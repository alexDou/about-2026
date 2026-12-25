"""Talks to the Agent over HTTP, as the Worker does."""

import asyncio
import json
from datetime import UTC, datetime
from pathlib import Path

import httpx
from starlette.testclient import TestClient

from app.chat.state import ChatState, read_state
from app.knowledge.embeddings import EmbeddingError
from app.knowledge.store import LocalStore
from app.main import create_app
from app.model_armor import ModelArmorError
from tests.chat.mock_model import MockModel
from tests.knowledge.search_file import PAGES, QUERY, write

KEY = "test-key"

type Events = list[tuple[str, dict]]


class FakeEmbeddings:
    fails = False

    def embed_query(self, query: str) -> list[float]:
        if self.fails:
            raise EmbeddingError("Gemini answered 503")
        return QUERY


class FakeChecks:
    """Stands in for Model Armor: finds a word, and is down on demand."""

    def __init__(self) -> None:
        self.refused = "4111"
        self.fails_on: str | None = None
        self.messages: list[str] = []
        self.answers: list[str] = []
        self.delay = 0.0
        self.most_at_once = 0
        self._running = 0

    async def finds_in_message(self, text: str) -> bool:
        self.messages.append(text)
        return self._finds(text)

    async def finds_in_answer(self, text: str) -> bool:
        self.answers.append(text)
        self._running += 1
        self.most_at_once = max(self.most_at_once, self._running)
        await asyncio.sleep(self.delay)
        self._running -= 1
        return self._finds(text)

    def _finds(self, text: str) -> bool:
        if self.fails_on is not None and self.fails_on in text:
            raise ModelArmorError("Model Armor cannot be used")
        return self.refused in text


class Chat:
    """One Visitor's browser: it keeps the state and sends it with the next message."""

    def __init__(self, folder: Path) -> None:
        self.model = MockModel()
        self.embeddings = FakeEmbeddings()
        self.checks = FakeChecks()
        self.state: str | None = None
        store = LocalStore(folder / "store")
        store.publish(write(folder / "new.sqlite", PAGES))
        self.http = TestClient(create_app(self.model, store, self.embeddings, self.checks))

    def post(self, message: str) -> httpx.Response:
        body = {"message": message} | ({"state": self.state} if self.state else {})
        return self.http.post("/chat", json=body)

    def send(self, message: str = "Hello") -> Events:
        response = self.post(message)
        assert response.status_code == 200, response.text
        events = read_events(response.text)
        for name, data in events:
            if name == "done":
                self.state = data["state"]
        return events

    def read_state(self) -> ChatState:
        assert self.state
        return read_state(self.state, KEY, datetime.now(UTC))


def read_events(body: str) -> Events:
    events = []
    for frame in body.removesuffix("\n\n").split("\n\n"):
        name, data = frame.split("\n")
        events.append((name.removeprefix("event: "), json.loads(data.removeprefix("data: "))))
    return events


def shown(events: Events) -> str:
    return "".join(data["text"] for name, data in events if name == "delta")
