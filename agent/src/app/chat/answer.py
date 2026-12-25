"""Answers one message: runs the Agent and turns what it writes into the contract's events."""

import logging
from collections.abc import AsyncGenerator
from contextlib import aclosing
from datetime import UTC, datetime
from typing import Final

from google.adk.events import Event
from google.adk.runners import InMemoryRunner

from app.agent import run_agent
from app.chat.checks import Checks, checked
from app.chat.conversation import Conversation
from app.chat.models import (
    ANSWER_MAX_LENGTH,
    DeltaEvent,
    DoneEvent,
    ErrorEvent,
    StreamEvent,
    WithdrawnEvent,
)
from app.chat.record import ChatRecord
from app.chat.reply import Evidence, Reply, clean, is_complete, read_partial
from app.chat.state import Turn
from app.model_armor import ModelArmorError

# What only Alex can answer: the link to Contact is shown whether the model asked for it or not.
_FOR_ALEX: Final = frozenset({Evidence.PROJECT, Evidence.MISSING, Evidence.CONTACT})

# Why Gemini itself refuses a message or stops an answer.
_BLOCKED: Final = frozenset({"SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"})

log = logging.getLogger(__name__)


class AgentUnavailableError(Exception):
    """The model or the check of the message could not be reached, and nothing was sent yet."""


async def answer(
    runner: InMemoryRunner, checks: Checks, conversation: Conversation, message: str, key: str
) -> AsyncGenerator[StreamEvent]:
    """Raises `AgentUnavailableError`, before the first event only. Leaves one log record."""
    record = ChatRecord(time=datetime.now(UTC), conversation_id=conversation.id, question=message)
    try:
        async with aclosing(_checked_answer(runner, checks, conversation, record, key)) as events:
            async for event in events:
                if isinstance(event, DeltaEvent):
                    record.answer += event.text
                yield event
                if isinstance(event, WithdrawnEvent):
                    record.blocked = True
                    is_unrelated = record.evidence is Evidence.UNRELATED
                    yield _done(conversation.after(None, is_unrelated=is_unrelated), key)
    finally:
        # Also when the Visitor leaves before the end.
        record.write()


async def _checked_answer(
    runner: InMemoryRunner,
    checks: Checks,
    conversation: Conversation,
    record: ChatRecord,
    key: str,
) -> AsyncGenerator[StreamEvent]:
    try:
        if await checks.finds_in_message(record.question):
            yield WithdrawnEvent()
            return
    except ModelArmorError as error:
        log.error("the message was not checked: %s", error)
        raise AgentUnavailableError from error
    unchecked = _answer(runner, conversation, record, key)
    try:
        async with aclosing(checked(unchecked, checks)) as events:
            async for event in events:
                yield event
    except ModelArmorError as error:
        # What was shown so far passed its check.
        log.error("the answer was not checked: %s", error)
        yield ErrorEvent()


async def _answer(
    runner: InMemoryRunner, conversation: Conversation, record: ChatRecord, key: str
) -> AsyncGenerator[StreamEvent]:
    """The unchecked answer. Withdrawn when Gemini itself blocks it."""
    started = False
    written = shown = ""
    try:
        async with aclosing(run_agent(runner, conversation, record.question)) as events:
            async for event in events:
                # ADK reports a failed call as an event without content, then raises.
                started = started or event.content is not None
                record.add(event)
                if event.error_code in _BLOCKED:
                    yield WithdrawnEvent()
                    return
                if event.get_function_calls() or event.get_function_responses():
                    if shown:
                        break
                    # Anything written beside a tool call is not the answer.
                    written = ""
                    continue
                # A complete response repeats its pieces.
                written = written + _text(event) if event.partial else _text(event)
                reply = read_partial(written)
                if reply is None:
                    continue
                record.evidence = reply.evidence
                is_unrelated = reply.evidence is Evidence.UNRELATED
                unanswered = conversation.after(None, is_unrelated=is_unrelated)
                if unanswered.status == "closed":
                    # The site says why; what the model writes is not needed.
                    yield _done(unanswered, key)
                    return
                text = clean(reply.answer)
                is_cut = len(text) > ANSWER_MAX_LENGTH
                is_last = is_cut or (not event.partial and is_complete(written))
                visible = _visible(text, is_last)
                if len(visible) > len(shown):
                    yield DeltaEvent(text=visible[len(shown) :])
                    shown = visible
                if is_last and shown:
                    turn = Turn(message=record.question, answer=shown)
                    yield _done(
                        conversation.after(turn, is_unrelated=is_unrelated),
                        key,
                        contact=_links_to_contact(reply),
                    )
                    return
    except Exception as error:
        # Its text may hold the Visitor's message.
        log.error("answering failed: %s", type(error).__name__)
        if not started:
            raise AgentUnavailableError from error
    else:
        log.error("answering failed: no usable reply")
    yield ErrorEvent()


def _done(conversation: Conversation, key: str, *, contact: bool = False) -> DoneEvent:
    state = conversation.sign(key, datetime.now(UTC))
    return DoneEvent(state=state, conversation=conversation.status, contact=contact)


def _links_to_contact(reply: Reply) -> bool:
    return reply.contact or reply.evidence in _FOR_ALEX


def _text(event: Event) -> str:
    parts = event.content.parts if event.content else None
    return "".join(part.text for part in parts or [] if part.text and not part.thought)


def _visible(text: str, is_last: bool) -> str:
    """What of the answer can be shown. Its last character waits until the whole is known to fit."""
    if len(text) > ANSWER_MAX_LENGTH:
        return text[: ANSWER_MAX_LENGTH - 1] + "…"
    return text if is_last else text[: ANSWER_MAX_LENGTH - 1]
