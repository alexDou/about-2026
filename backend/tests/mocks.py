"""What the handlers need from outside, mocked along its contracts."""

from datetime import UTC, datetime
from unittest.mock import AsyncMock, Mock

from app.dependencies import Dependencies
from app.human_check import ChallengeParameters, ChallengeResponse

NOW = datetime(2026, 11, 20, 13, 5, tzinfo=UTC)
CHALLENGE = ChallengeResponse(
    parameters=ChallengeParameters(
        algorithm="PBKDF2/SHA-256",
        cost=1000,
        key_length=32,
        key_prefix="00",
        nonce="a" * 32,
        salt="b" * 32,
        expires_at=1_795_000_000,
    ),
    signature="c" * 64,
)


def passing_human_check() -> Mock:
    mock = Mock()
    mock.verify.return_value = True
    return mock


def mock_dependencies(**given: object) -> Dependencies:
    """The given dependencies, and a mock for every other one."""
    defaults = {
        "mailer": AsyncMock(),
        "human_check": passing_human_check(),
        "agent": Mock(),
        "chat_state_key": "test-key",
        "clock": lambda: NOW,
        "run_in_background": Mock(),
    }
    return Dependencies(**{**defaults, **given})
