"""Answers one message: runs the Agent and turns what it writes into the contract's events."""

import logging
from collections.abc import AsyncGenerator
from contextlib import aclosing
from datetime import UTC, datetime
from typing import Final

from google.adk.events import Event
from google.adk.runners import InMemoryRunner

from app.agent import run_agent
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

# What only Alex can answer: the link to Contact is shown whether the model asked for it or not.
_FOR_ALEX: Final = frozenset({Evidence.PROJECT, Evidence.MISSING, Evidence.CONTACT})

# Why Gemini itself refuses a message or stops an answer.
_BLOCKED: Final = frozenset({"SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION"})

log = logging.getLogger(__name__)


class AgentUnavailableError(Exception):
    """The model could not be reached, and nothing was sent yet."""


async def answer(
    runner: InMemoryRunner, conversation: Conversation, message: str, key: str
) -> AsyncGenerator[StreamEvent]:
    """Raises `AgentUnavailableError`, before the first event only. Leaves one log record."""
    record = ChatRecord(time=datetime.now(UTC), conversation_id=conversation.id, question=message)
    try:
        async with aclosing(_answer(runner, conversation, record, key)) as events:
            async for event in events:
                if isinstance(event, DeltaEvent):
                    record.answer += event.text
                yield event
    finally:
        # Also when the Visitor leaves before the end.
        record.write()


async def _answer(
    runner: InMemoryRunner, conversation: Conversation, record: ChatRecord, key: str
) -> AsyncGenerator[StreamEvent]:
    def done(after: Conversation, *, contact: bool = False) -> DoneEvent:
        state = after.sign(key, datetime.now(UTC))
        return DoneEvent(state=state, conversation=after.status, contact=contact)

    started = False
    written = shown = ""
    try:
        async with aclosing(run_agent(runner, conversation, record.question)) as events:
            async for event in events:
                # ADK reports a failed call as an event without content, then raises.
                started = started or event.content is not None
                record.add(event)
                if event.error_code in _BLOCKED:
                    record.blocked = True
                    yield WithdrawnEvent()
                    yield done(conversation.after(None))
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
                    yield done(unanswered)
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
                    yield done(
                        conversation.after(turn, is_unrelated=is_unrelated),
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
