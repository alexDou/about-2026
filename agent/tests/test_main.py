from collections.abc import AsyncGenerator
from pathlib import Path

import pytest
from google.adk.models import BaseLlm, LlmRequest, LlmResponse
from google.genai import types
from pydantic import PrivateAttr
from starlette.testclient import TestClient

from app.knowledge.store import LocalStore
from app.main import create_app
from tests.knowledge.knowledge_file import write_knowledge

GREETING = (
    "Hi, I'm Alex's AI agent. Ask me about Alex's work, skills and approach. I can make mistakes. "
    "Conversations are kept for 30 days to improve my answers, so please don't share personal "
    "details."
)


ANSWER = "Alex builds web apps."


class MockModel(BaseLlm):
    """Stands in for Gemini: records each request and always gives the same answer."""

    answer: str | None = ANSWER

    model: str = "mock"
    _requests: list[LlmRequest] = PrivateAttr(default_factory=list)

    async def generate_content_async(
        self, llm_request: LlmRequest, stream: bool = False
    ) -> AsyncGenerator[LlmResponse]:
        self._requests.append(llm_request)
        if self.answer is None:
            yield LlmResponse(error_code="SAFETY")
            return
        yield LlmResponse(
            content=types.Content(role="model", parts=[types.Part.from_text(text=self.answer)])
        )

    @property
    def requests(self) -> list[LlmRequest]:
        return self._requests


@pytest.fixture(autouse=True)
def no_key(monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def model() -> MockModel:
    return MockModel()


@pytest.fixture
def store(tmp_path: Path) -> LocalStore:
    store = LocalStore(tmp_path / "store")
    store.publish(write_knowledge(tmp_path / "new.sqlite"))
    return store


@pytest.fixture
def client(model: MockModel, store: LocalStore) -> TestClient:
    return TestClient(create_app(model, store))


def sent_texts(request: LlmRequest) -> list[str | None]:
    return [part.text for content in request.contents for part in content.parts or []]


def test_a_message_is_answered_with_the_models_text(client: TestClient) -> None:
    response = client.post("/chat", json={"message": "Hello"})
    assert response.status_code == 200
    assert response.json() == {"text": ANSWER}


def test_the_model_gets_the_message_and_is_told_the_greeting(
    client: TestClient, model: MockModel
) -> None:
    client.post("/chat", json={"message": "Hello"})
    [request] = model.requests
    assert sent_texts(request) == ["Hello"]
    assert GREETING in str(request.config.system_instruction)


def test_nothing_is_remembered_between_requests(client: TestClient, model: MockModel) -> None:
    client.post("/chat", json={"message": "First"})
    client.post("/chat", json={"message": "Second"})
    assert sent_texts(model.requests[1]) == ["Second"]


def test_a_malformed_body_answers_422_without_repeating_it(
    client: TestClient, model: MockModel
) -> None:
    response = client.post("/chat", json={"message": ["not text"]})
    assert response.status_code == 422
    assert response.json() == {"detail": "Invalid request"}
    assert model.requests == []


@pytest.mark.parametrize("answer", [None, ""])
def test_no_answer_from_the_model_answers_503(answer: str | None, store: LocalStore) -> None:
    client = TestClient(create_app(MockModel(answer=answer), store))
    response = client.post("/chat", json={"message": "Hello"})
    assert response.status_code == 503
    assert response.json() == {"detail": "The Agent is unavailable"}


def test_the_app_starts_without_a_key(store: LocalStore) -> None:
    with TestClient(create_app(store=store)) as client:
        assert client.get("/nope").status_code == 404


def test_without_knowledge_the_agent_is_unavailable(model: MockModel, tmp_path: Path) -> None:
    client = TestClient(create_app(model, LocalStore(tmp_path / "empty")))
    response = client.post("/chat", json={"message": "Hello"})
    assert response.status_code == 503
    assert response.json() == {"detail": "The Agent is unavailable"}
    assert model.requests == []
