"""The contract between Worker and Agent (Unit 7.0), mirrored by
`backend-ts/src/app/chat/schema.ts`: `POST /chat` takes an `AgentRequest` and answers with a stream
of server-sent events, which the Worker passes on to the browser.
"""

from typing import Annotated, ClassVar, Final, Literal

from pydantic import BaseModel, BeforeValidator, Field
from pydantic_core import PydanticCustomError

# Lengths are in code points.
MESSAGE_MAX_LENGTH: Final = 1000
ANSWER_MAX_LENGTH: Final = 2000
CONVERSATION_MAX_MESSAGES: Final = 20
# Room for a full Conversation at the limits above, four bytes a character, in base64.
STATE_MAX_LENGTH: Final = 400_000


def _refuse_null(value: object) -> object:
    """An optional field is left out, never sent as null."""
    if value is None:
        raise PydanticCustomError("string_type", "Input should be a valid string")
    return value


class AgentRequest(BaseModel):
    """What the Worker sends. It has already cleaned the message and checked the human."""

    message: Annotated[str, Field(min_length=1, max_length=MESSAGE_MAX_LENGTH)]
    state: Annotated[
        str | None, Field(min_length=1, max_length=STATE_MAX_LENGTH), BeforeValidator(_refuse_null)
    ] = None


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
