"""What Model Armor has to pass before it goes on: the Visitor's message to the model, and the
answer to the Visitor. Only these two texts are sent there."""

import asyncio
import re
from collections.abc import AsyncGenerator
from contextlib import aclosing
from typing import Final, Protocol

from app.chat.models import DeltaEvent, DoneEvent, StreamEvent, WithdrawnEvent
from app.model_armor import ModelArmor

# A check takes about half a second (portfolio-m19f).
_TIMEOUT_SECONDS: Final = 10

# Where a sentence ends: after its mark when a space follows, before a line break, and after the
# marks of languages that write no space.
_SENTENCE_END: Final = re.compile(r"[.!?:…](?=\s)|(?=\n)|[。！？]")


class Checks(Protocol):
    """Each tells whether something was found. Raises `ModelArmorError` when it was not checked."""

    async def finds_in_message(self, text: str) -> bool: ...

    async def finds_in_answer(self, text: str) -> bool: ...


class ModelArmorChecks:
    def __init__(self, prompt_template: str, response_template: str) -> None:
        """Raises `ModelArmorError`."""
        self._messages = ModelArmor(prompt_template, _TIMEOUT_SECONDS)
        self._answers = ModelArmor(response_template, _TIMEOUT_SECONDS)

    async def finds_in_message(self, text: str) -> bool:
        return bool(await asyncio.to_thread(self._messages.prompt_matches, text))

    async def finds_in_answer(self, text: str) -> bool:
        return bool(await asyncio.to_thread(self._answers.response_matches, text))


async def checked(
    events: AsyncGenerator[StreamEvent], checks: Checks
) -> AsyncGenerator[StreamEvent]:
    """Passes the answer on sentence by sentence, each once a check of everything written so far
    has found nothing. Otherwise it ends with `withdrawn`.

    One check runs at a time. The model writes on meanwhile, and what it writes goes into the next
    check; the last one covers the whole answer. Raises `ModelArmorError`.
    """
    written = ""
    ending: list[StreamEvent] = []
    changed = asyncio.Event()

    async def read() -> None:
        nonlocal written
        async with aclosing(events):
            async for event in events:
                if isinstance(event, DeltaEvent):
                    written += event.text
                else:
                    ending.append(event)
                changed.set()

    reading = asyncio.create_task(read())
    reading.add_done_callback(lambda _: changed.set())
    passed = shown = 0
    try:
        while True:
            await changed.wait()
            changed.clear()
            text, is_whole = written, reading.done()
            if is_whole:
                await reading  # Raises what the reading failed with.
            if any(not isinstance(event, DoneEvent) for event in ending):
                # The answer broke off: what was not shown yet never will be.
                break
            end = len(text) if is_whole else _sentence_end(text)
            if end > shown:
                if len(text) > passed:
                    if await checks.finds_in_answer(text):
                        yield WithdrawnEvent()
                        return
                    passed = len(text)
                yield DeltaEvent(text=text[shown:end])
                shown = end
            if is_whole:
                break
        for event in ending:
            yield event
    finally:
        reading.cancel()
        await asyncio.gather(reading, return_exceptions=True)


def _sentence_end(text: str) -> int:
    """Behind the last finished sentence; 0 when there is none."""
    return max((match.end() for match in _SENTENCE_END.finditer(text)), default=0)
