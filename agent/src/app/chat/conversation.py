"""Where a Conversation stands between two messages. The browser holds it as the signed state."""

from dataclasses import dataclass, replace
from datetime import datetime
from typing import Literal, Self
from uuid import uuid4

from app.chat.models import CONVERSATION_MAX_MESSAGES
from app.chat.state import (
    STATE_LIFETIME,
    UNRELATED_MAX,
    ChatState,
    StateError,
    Turn,
    read_state,
    sign_state,
)


@dataclass(frozen=True)
class Conversation:
    id: str
    messages: int = 0
    unrelated: int = 0
    turns: tuple[Turn, ...] = ()

    @classmethod
    def new(cls) -> Self:
        return cls(id=uuid4().hex)

    @classmethod
    def resume(cls, signed: str, key: str, now: datetime) -> Self:
        """Raises `StateError`, also when the Conversation is over."""
        state = read_state(signed, key, now)
        conversation = cls(
            state.conversation_id, state.messages, state.unrelated, tuple(state.turns)
        )
        if conversation.status != "open":
            raise StateError
        return conversation

    @property
    def status(self) -> Literal["open", "closed", "full"]:
        if self.unrelated >= UNRELATED_MAX:
            return "closed"
        return "full" if self.messages >= CONVERSATION_MAX_MESSAGES else "open"

    def after(self, turn: Turn | None, *, is_unrelated: bool = False) -> Self:
        """With one more message. It has no turn when the Visitor was shown no answer to it."""
        return replace(
            self,
            messages=self.messages + 1,
            unrelated=self.unrelated + is_unrelated,
            turns=(*self.turns, turn) if turn else self.turns,
        )

    def sign(self, key: str, now: datetime) -> str:
        state = ChatState(
            version=1,
            conversation_id=self.id,
            expires_at=int((now + STATE_LIFETIME).timestamp()),
            messages=self.messages,
            unrelated=self.unrelated,
            turns=list(self.turns),
        )
        return sign_state(state, key)
