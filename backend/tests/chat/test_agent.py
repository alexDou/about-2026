"""The Agent client against a mocked HTTP client."""

import asyncio
import json
import logging
from unittest.mock import AsyncMock

import pytest

from app.chat.agent import AgentUnavailableError, HttpAgent
from app.chat.id_token import IdTokenError
from app.chat.models import AgentRequest
from tests.chat.mock_http import MockHttp, MockResponse

URL = "https://agent.example"
REQUEST = AgentRequest(message="Grüße", state="a.b")


def ask(agent: HttpAgent, request: AgentRequest = REQUEST) -> bytes:
    async def run() -> bytes:
        return b"".join([chunk async for chunk in await agent.ask(request)])

    return asyncio.run(run())


def test_posts_the_message_and_streams_the_answer() -> None:
    http = MockHttp(MockResponse(200, b"one", b"two"))
    assert ask(HttpAgent(http, URL, id_token=AsyncMock(return_value="token"))) == b"onetwo"
    [call] = http.calls
    assert (call.method, call.url) == ("POST", "https://agent.example/chat")
    assert json.loads(call.body or "") == {"message": "Grüße", "state": "a.b"}
    assert call.headers["content-type"] == "application/json"
    assert call.headers["authorization"] == "Bearer token"


def test_a_first_message_has_no_state() -> None:
    http = MockHttp(MockResponse())
    ask(HttpAgent(http, URL), AgentRequest(message="Hello"))
    assert json.loads(http.calls[0].body or "") == {"message": "Hello"}


def test_without_a_token_source_no_token_is_sent() -> None:
    http = MockHttp(MockResponse())
    ask(HttpAgent(http, URL))
    assert "authorization" not in http.calls[0].headers


def test_the_address_header_cloudflare_adds_is_overwritten() -> None:
    http = MockHttp(MockResponse(), MockResponse())
    agent = HttpAgent(http, URL)
    ask(agent)
    asyncio.run(agent.wake())
    assert [call.headers["cf-connecting-ip"] for call in http.calls] == ["0.0.0.0"] * 2  # noqa: S104


@pytest.mark.parametrize("status", [302, 400, 401, 403, 404, 422, 429, 500, 503])
def test_any_other_status_is_unavailable(status: int) -> None:
    response = MockResponse(status, b"details")
    with pytest.raises(AgentUnavailableError, match=str(status)):
        ask(HttpAgent(MockHttp(response), URL))
    assert response.closed


def test_a_lost_connection_is_unavailable() -> None:
    with pytest.raises(AgentUnavailableError):
        ask(HttpAgent(MockHttp(OSError("refused")), URL))


def test_without_a_token_the_agent_is_not_asked() -> None:
    http = MockHttp()
    with pytest.raises(AgentUnavailableError):
        ask(HttpAgent(http, URL, id_token=AsyncMock(side_effect=IdTokenError("no token"))))
    assert http.calls == []


def test_waking_signs_in_and_ignores_the_answer() -> None:
    response = MockResponse(405)
    http = MockHttp(response)
    asyncio.run(HttpAgent(http, URL, id_token=AsyncMock(return_value="token")).wake())
    [call] = http.calls
    assert (call.method, call.url, call.body) == ("GET", "https://agent.example/chat", None)
    assert call.headers["authorization"] == "Bearer token"
    assert response.closed


@pytest.mark.parametrize("failure", [OSError("refused"), IdTokenError("no token")])
def test_waking_never_raises(failure: Exception, caplog: pytest.LogCaptureFixture) -> None:
    with caplog.at_level(logging.WARNING):
        asyncio.run(HttpAgent(MockHttp(), URL, id_token=AsyncMock(side_effect=failure)).wake())
    assert "not woken" in caplog.text
