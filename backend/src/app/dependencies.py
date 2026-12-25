"""What the handlers need from outside, handed over by the entry module (or a test) as plain
values. Nothing here imports the Workers runtime."""

from collections.abc import AsyncGenerator, Callable, Coroutine
from dataclasses import dataclass
from datetime import datetime
from typing import Any, Protocol

from app.chat.models import AgentRequest
from app.contact.models import ContactRequest
from app.human_check import ChallengeResponse


class ContactMailer(Protocol):
    """Emails a Contact request to the Owner. Raises `MailerError` when it cannot."""

    async def send(self, request: ContactRequest, sent_at: datetime) -> None: ...


class HumanCheck(Protocol):
    """Tells Visitors from bots with a proof of work the browser solves."""

    def create_challenge(self) -> ChallengeResponse: ...

    async def verify(self, payload: str) -> bool:
        """Whether `payload` is a solved, signed, unexpired challenge. Never raises."""
        ...


class Agent(Protocol):
    """The AI Agent behind Chat."""

    async def ask(self, request: AgentRequest) -> AsyncGenerator[bytes]:
        """The answer's server-sent events, cut anywhere. Raises `AgentUnavailableError` when there
        is no answer; the stream raises when it breaks."""
        ...

    async def wake(self) -> None:
        """Starts the Agent if it sleeps. Never raises."""
        ...


@dataclass(frozen=True)
class Dependencies:
    mailer: ContactMailer
    human_check: HumanCheck
    agent: Agent
    # Checks the signed state of a Conversation.
    chat_state_key: str
    # The current time, timezone-aware.
    clock: Callable[[], datetime]
    # Runs work that the response does not wait for.
    run_in_background: Callable[[Coroutine[Any, Any, None]], None]
