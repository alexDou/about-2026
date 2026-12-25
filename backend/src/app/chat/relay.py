"""Passes the Agent's events on to the browser as they arrive, and makes sure the answer has an
end."""

import logging
from collections.abc import AsyncGenerator
from contextlib import aclosing

from app.chat.models import DoneEvent, ErrorEvent, encode_event

logger = logging.getLogger(__name__)

_EVENT_END = b"\n\n"
_LAST_EVENTS = tuple(f"event: {event.event}\n".encode() for event in (DoneEvent, ErrorEvent))


async def relay(stream: AsyncGenerator[bytes]) -> AsyncGenerator[bytes]:
    """Whole events only: half of one would swallow the `error` event that follows it. That event is
    added when the stream breaks or stops without a last event."""
    waiting = b""
    ended = False
    async with aclosing(stream):
        try:
            async for chunk in stream:
                events, end, waiting = (waiting + chunk).rpartition(_EVENT_END)
                if end:
                    ended = events.rpartition(_EVENT_END)[2].startswith(_LAST_EVENTS)
                    yield events + end
        except Exception as error:
            # Only its type: the text may hold part of the answer.
            logger.warning("The Agent's stream broke: %s", type(error).__name__)
    if not ended:
        logger.warning("The Agent's answer broke off")
        yield encode_event(ErrorEvent()).encode()
