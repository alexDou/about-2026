"""The Chat contracts (Unit 7.0).

Browser and Worker, mirrored by `frontend/src/services/api/chat-schema.ts`:
  `POST /api/chat` takes a `ChatRequest` and answers with a stream of server-sent events, or with
  400 failed human check or a state that is changed, expired, closed or full, 422 message empty or
  too long,
  429 limit reached (`ChatLimitResponse`), 503 the Agent is unavailable. Errors carry a `detail`.

Worker and Agent, mirrored by `agent/src/app/chat/models.py`:
  `POST /chat` takes an `AgentRequest` and answers with the same events, which the Worker passes on.
"""

import re
from enum import IntEnum
from typing import Annotated, ClassVar, Final, Literal

from pydantic import BaseModel, BeforeValidator, Field

from app.http import ErrorResponse
from app.human_check import ALTCHA_MAX_LENGTH
from app.text import refuse_null, trim

# Lengths are in code points, as zod counts them.
MESSAGE_MAX_LENGTH: Final = 1000
ANSWER_MAX_LENGTH: Final = 2000
CONVERSATION_MAX_MESSAGES: Final = 20
# Room for a full Conversation at the limits above, four bytes a character, in base64.
STATE_MAX_LENGTH: Final = 400_000

_LINE_BREAKS = re.compile(r"\r\n|[\x0b\x0c\r\x85\u2028\u2029]")
# Unicode category Cc without the line feed.
_CONTROL_CHARACTERS = re.compile(r"[\x00-\x09\x0b-\x1f\x7f-\x9f]")


class ChatStatus(IntEnum):
    STREAM = 200
    REFUSED = 400
    INVALID_MESSAGE = 422
    LIMIT_REACHED = 429
    UNAVAILABLE = 503


def _clean(value: object) -> object:
    """A message keeps its lines; tabs become spaces, other control characters go, then it is
    trimmed. Non-strings pass through for the type check."""
    if not isinstance(value, str):
        return value
    lines = _LINE_BREAKS.sub("\n", value).replace("\t", " ")
    return trim(_CONTROL_CHARACTERS.sub("", lines))


# `Field` sits before `BeforeValidator`, so the limits hold on the cleaned value.
type Message = Annotated[
    str, Field(min_length=1, max_length=MESSAGE_MAX_LENGTH), BeforeValidator(_clean)
]
type State = Annotated[
    str | None, Field(min_length=1, max_length=STATE_MAX_LENGTH), BeforeValidator(refuse_null)
]


class ChatAccess(BaseModel):
    """What lets a message in, read before the message is: `altcha` with a Conversation's first
    message, `state` with every other."""

    altcha: Annotated[
        str | None, Field(min_length=1, max_length=ALTCHA_MAX_LENGTH), BeforeValidator(refuse_null)
    ] = None
    state: State = None


class ChatRequest(ChatAccess):
    """`POST /api/chat`."""

    message: Message


class AgentRequest(BaseModel):
    """What the Worker sends the Agent. Never the human check or the Visitor's IP address."""

    message: Message
    state: State = None


class DeltaEvent(BaseModel):
    """A checked piece of the answer."""

    event: ClassVar[Literal["delta"]] = "delta"
    text: str


class WithdrawnEvent(BaseModel):
    """Drop the text shown so far and show the refusal."""

    event: ClassVar[Literal["withdrawn"]] = "withdrawn"


class DoneEvent(BaseModel):
    """The answer is complete: the new state, how the Conversation stands, and whether to show the
    link to Contact."""

    event: ClassVar[Literal["done"]] = "done"
    state: str
    conversation: Literal["open", "closed", "full"]
    contact: bool


class ErrorEvent(BaseModel):
    """The answer broke off."""

    event: ClassVar[Literal["error"]] = "error"


type StreamEvent = DeltaEvent | WithdrawnEvent | DoneEvent | ErrorEvent


def encode_event(event: StreamEvent) -> str:
    """One server-sent event. JSON escapes line breaks, so the data is always one line."""
    return f"event: {event.event}\ndata: {event.model_dump_json()}\n\n"


class ChatLimitResponse(ErrorResponse):
    """`POST /api/chat` answering 429: the Visitor's own limit, or the site's for the day."""

    limit: Literal["visitor", "site"]
