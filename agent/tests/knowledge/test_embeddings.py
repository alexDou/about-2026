"""Embeddings, against the Gemini API's documented request and response."""

import json

import httpx
import pytest

from app.knowledge.embeddings import EmbeddingError, GeminiEmbeddings


def client(status: int, body: object, seen: list[httpx.Request]) -> GeminiEmbeddings:
    def answer(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(status, json=body)

    return GeminiEmbeddings("test-key", transport=httpx.MockTransport(answer))


def test_asks_for_one_document_vector() -> None:
    seen: list[httpx.Request] = []
    values = [0.5] * 768
    answer = {"embedding": {"values": values}, "embeddings": [{"values": values}]}
    assert client(200, answer, seen).embed_text("Kafka", "A log.") == values
    [request] = seen
    assert "/models/gemini-embedding-2:" in request.url.path
    assert request.headers["x-goog-api-key"] == "test-key"
    sent = json.dumps(json.loads(request.content))
    assert '"title: Kafka | text: A log."' in sent
    assert '"outputDimensionality": 768' in sent


@pytest.mark.parametrize(
    ("status", "body"),
    [
        (400, {"error": {"code": 400, "message": "secret detail", "status": "INVALID"}}),
        (200, {"embeddings": []}),
        (200, {"embeddings": [{"values": [0.5] * 10}]}),
    ],
)
def test_a_failed_call_or_an_unusable_vector_is_an_error(status: int, body: object) -> None:
    with pytest.raises(EmbeddingError):
        client(status, body, []).embed_text("Kafka", "A log.")


def test_a_query_is_sent_as_a_search() -> None:
    seen: list[httpx.Request] = []
    values = [0.5] * 768
    answer = {"embedding": {"values": values}, "embeddings": [{"values": values}]}
    assert client(200, answer, seen).embed_query("Does Alex know Kafka?") == values
    assert b"task: search result | query: Does Alex know Kafka?" in seen[0].content
