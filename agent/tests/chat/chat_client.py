"""Talks to the Agent over HTTP, as the Worker does."""

import json
from datetime import UTC, datetime
from pathlib import Path

import httpx
from starlette.testclient import TestClient

from app.chat.state import ChatState, read_state
from app.knowledge.embeddings import EmbeddingError
from app.knowledge.store import LocalStore
from app.main import create_app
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


class Chat:
    """One Visitor's browser: it keeps the state and sends it with the next message."""

    def __init__(self, folder: Path) -> None:
        self.model = MockModel()
        self.embeddings = FakeEmbeddings()
        self.state: str | None = None
        store = LocalStore(folder / "store")
        store.publish(write(folder / "new.sqlite", PAGES))
        self.http = TestClient(create_app(self.model, store, self.embeddings))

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
