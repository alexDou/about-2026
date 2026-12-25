from pathlib import Path

import pytest

from tests.chat.chat_client import KEY, Chat


@pytest.fixture(autouse=True)
def environment(monkeypatch: pytest.MonkeyPatch) -> None:
    """No key, so that a test which would call Google fails, and a secret of the tests' own."""
    for name in (
        "GEMINI_API_KEY",
        "GOOGLE_API_KEY",
        "MODEL_ARMOR_PROMPT_TEMPLATE",
        "MODEL_ARMOR_RESPONSE_TEMPLATE",
    ):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("CHAT_STATE_HMAC_KEY", KEY)


@pytest.fixture
def chat(tmp_path: Path, environment: None) -> Chat:
    return Chat(tmp_path)
