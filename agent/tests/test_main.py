"""The HTTP interface apart from the answers, which `tests/chat/` covers."""

from pathlib import Path

import pytest
from starlette.testclient import TestClient

from app.knowledge.store import LocalStore
from app.main import create_app
from tests.chat.chat_client import Chat, FakeChecks, FakeEmbeddings
from tests.chat.mock_model import MockModel, replies

UNAVAILABLE = {"detail": "The Agent is unavailable"}


def test_the_events_are_a_stream_that_is_not_stored(chat: Chat) -> None:
    chat.model.will(replies("Hello."))
    response = chat.post("Hello")
    assert response.headers["content-type"].startswith("text/event-stream")
    assert response.headers["cache-control"] == "no-store"


def test_a_malformed_body_answers_422_without_repeating_it(chat: Chat) -> None:
    response = chat.http.post("/chat", json={"message": ["not text"]})
    assert response.status_code == 422
    assert response.json() == {"detail": "Invalid request"}
    assert chat.model.requests == []


@pytest.mark.parametrize(
    "missing",
    [
        "GEMINI_API_KEY",
        "CHAT_STATE_HMAC_KEY",
        "MODEL_ARMOR_PROMPT_TEMPLATE",
        "MODEL_ARMOR_RESPONSE_TEMPLATE",
    ],
)
def test_without_a_setting_the_app_starts_but_is_unavailable(
    chat: Chat, tmp_path: Path, monkeypatch: pytest.MonkeyPatch, missing: str
) -> None:
    template = "projects/p/locations/europe-west1/templates/t"
    monkeypatch.setenv("GEMINI_API_KEY", "test-key")
    monkeypatch.setenv("MODEL_ARMOR_PROMPT_TEMPLATE", template)
    monkeypatch.setenv("MODEL_ARMOR_RESPONSE_TEMPLATE", template)
    monkeypatch.delenv(missing)
    # The real client signs in to Google when it is created.
    monkeypatch.setattr("app.chat.checks.ModelArmor", lambda *_: None)
    model = MockModel()
    client = TestClient(create_app(model, LocalStore(tmp_path / "store")))
    response = client.post("/chat", json={"message": "Hello"})
    assert (response.status_code, response.json()) == (503, UNAVAILABLE)
    assert model.requests == []


def test_without_knowledge_the_agent_is_unavailable(tmp_path: Path) -> None:
    model = MockModel()
    store = LocalStore(tmp_path / "empty")
    client = TestClient(create_app(model, store, FakeEmbeddings(), FakeChecks()))
    response = client.post("/chat", json={"message": "Hello"})
    assert (response.status_code, response.json()) == (503, UNAVAILABLE)
    assert model.requests == []
