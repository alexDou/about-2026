"""The signed state of a Conversation (Unit 7.0): the browser holds it between messages, so earlier
turns cannot be forged. The Visitor can read it but not change it. The Agent signs a new one after
each answer; the Worker and the Agent both read it. `backend-ts/src/app/chat/state.ts` mirrors this
file.

A state is `<payload>.<signature>`, both base64url without padding: the payload is the JSON of
`ChatState`, the signature an HMAC-SHA256 over the encoded payload.
"""

import base64
import hmac
from datetime import datetime, timedelta
from typing import Annotated, Final, Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from app.chat.models import ANSWER_MAX_LENGTH, CONVERSATION_MAX_MESSAGES, MESSAGE_MAX_LENGTH

# The third Unrelated prompt closes the Conversation.
UNRELATED_MAX: Final = 3
# From when a state is signed to when it expires.
STATE_LIFETIME: Final = timedelta(hours=24)


class StateError(Exception):
    """The state is changed, expired or of another version."""


class _Strict(BaseModel):
    model_config = ConfigDict(
        strict=True, frozen=True, alias_generator=to_camel, validate_by_name=True
    )


class Turn(_Strict):
    message: Annotated[str, Field(min_length=1, max_length=MESSAGE_MAX_LENGTH)]
    answer: Annotated[str, Field(min_length=1, max_length=ANSWER_MAX_LENGTH)]


class ChatState(_Strict):
    version: Literal[1]
    conversation_id: Annotated[str, Field(min_length=1)]
    # Unix time in seconds from which the state is refused.
    expires_at: int
    # Messages the Visitor has sent, blocked ones included, and the Unrelated prompts among them.
    messages: Annotated[int, Field(ge=1, le=CONVERSATION_MAX_MESSAGES)]
    unrelated: Annotated[int, Field(ge=0, le=UNRELATED_MAX)]
    turns: Annotated[list[Turn], Field(max_length=CONVERSATION_MAX_MESSAGES)]


def _signature(payload: bytes, key: str) -> bytes:
    if not key:
        raise ValueError("CHAT_STATE_HMAC_KEY is not set")
    return _encode(hmac.digest(key.encode(), payload, "sha256"))


def _encode(data: bytes) -> bytes:
    return base64.urlsafe_b64encode(data).rstrip(b"=")


def sign_state(state: ChatState, key: str) -> str:
    payload = _encode(state.model_dump_json(by_alias=True).encode())
    return (payload + b"." + _signature(payload, key)).decode()


def read_state(signed: str, key: str, now: datetime) -> ChatState:
    """The state, once its signature, shape and expiry are checked. Raises `StateError`."""
    # A lone surrogate cannot be encoded; replaced, it fails the signature like any change.
    payload, _, signature = signed.encode(errors="replace").partition(b".")
    if not hmac.compare_digest(signature, _signature(payload, key)):
        raise StateError
    try:
        padded = payload + b"=" * (-len(payload) % 4)
        state = ChatState.model_validate_json(base64.urlsafe_b64decode(padded))
    except ValueError as error:
        raise StateError from error
    if now.timestamp() >= state.expires_at:
        raise StateError
    return state
