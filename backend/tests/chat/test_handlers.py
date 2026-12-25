"""`GET /api/chat/challenge` and `POST /api/chat` through the route table, with the Agent client
mocked along its contract."""

import asyncio
import json
from collections.abc import AsyncGenerator
from unittest.mock import AsyncMock, Mock

import pytest

from app.chat.agent import AgentUnavailableError
from app.chat.models import AgentRequest, DeltaEvent, DoneEvent, WithdrawnEvent, encode_event
from app.http import ApiRequest, ApiResponse
from app.routes import dispatch
from tests.chat.states import signed_state
from tests.mocks import CHALLENGE, NOW, mock_dependencies

FIRST = {"message": "Hello", "altcha": "payload"}
DELTA = encode_event(DeltaEvent(text="Grüße")).encode()
DONE = encode_event(DoneEvent(state="a.b", conversation="open", contact=False)).encode()
ERROR = b"event: error\ndata: {}\n\n"


class MockAgent:
    """Answers with the given chunks. An exception among them is raised in its place."""

    def __init__(self, *chunks: bytes | Exception):
        self.chunks = chunks
        self.requests: list[AgentRequest] = []
        self.closed = False
        self.wake = AsyncMock()

    async def ask(self, request: AgentRequest) -> AsyncGenerator[bytes]:
        self.requests.append(request)
        return self._stream()

    async def _stream(self) -> AsyncGenerator[bytes]:
        try:
            for chunk in self.chunks:
                if isinstance(chunk, Exception):
                    raise chunk
                yield chunk
        finally:
            self.closed = True


@pytest.fixture
def agent() -> MockAgent:
    return MockAgent(DELTA, DONE)


def post(agent: object, body: object, **given: object) -> tuple[ApiResponse, bytes]:
    """The response and everything its body streams."""

    async def run() -> tuple[ApiResponse, bytes]:
        raw = body if isinstance(body, bytes) else json.dumps(body).encode()
        request = ApiRequest(
            method="POST",
            path="/api/chat",
            body=raw,
        )
        response = await dispatch(request, mock_dependencies(agent=agent, **given))
        if isinstance(response.body, str):
            return response, response.body.encode()
        return response, b"".join([chunk async for chunk in response.body])

    return asyncio.run(run())


def test_a_first_message_gets_the_agents_stream(agent: MockAgent) -> None:
    response, body = post(agent, FIRST)
    assert response.status == 200
    assert response.headers["content-type"] == "text/event-stream"
    assert response.headers["cache-control"] == "no-store"
    assert body == DELTA + DONE


def test_the_stream_is_passed_on_as_it_arrives() -> None:
    """The first piece is out before the Agent has written the second."""

    async def run() -> None:
        written = asyncio.Event()

        async def stream() -> AsyncGenerator[bytes]:
            yield DELTA
            await written.wait()
            yield DONE

        agent = Mock(ask=AsyncMock(return_value=stream()))
        request = ApiRequest(method="POST", path="/api/chat", body=json.dumps(FIRST).encode())
        response = await dispatch(request, mock_dependencies(agent=agent))
        assert not isinstance(response.body, str)
        assert await anext(response.body) == DELTA
        written.set()
        assert await anext(response.body) == DONE

    asyncio.run(run())


def test_the_agent_gets_the_cleaned_message_without_the_human_check(agent: MockAgent) -> None:
    post(agent, {**FIRST, "message": "  One\r\ntwo\x00 "})
    assert agent.requests == [AgentRequest(message="One\ntwo")]


def test_a_following_message_needs_no_human_check(agent: MockAgent) -> None:
    human_check, state = Mock(), signed_state()
    response, _ = post(agent, {"message": "And?", "state": state}, human_check=human_check)
    assert response.status == 200
    assert agent.requests == [AgentRequest(message="And?", state=state)]
    human_check.verify.assert_not_called()


def test_the_human_check_gets_the_widgets_payload(agent: MockAgent) -> None:
    human_check = Mock()
    post(agent, FIRST, human_check=human_check)
    human_check.verify.assert_called_once_with("payload")


def test_400_when_the_human_check_rejects(agent: MockAgent) -> None:
    human_check = Mock()
    human_check.verify.return_value = False
    response, body = post(agent, FIRST, human_check=human_check)
    assert response.status == 400
    assert json.loads(body) == {"detail": "Human check failed"}
    assert agent.requests == []


@pytest.mark.parametrize(
    "body",
    [
        b"",
        b"not json",
        b"[]",
        {"message": "Hello"},
        {"message": "Hello", "altcha": ""},
        {"message": "Hello", "altcha": None},
        {"message": "Hello", "altcha": 7},
        {"message": "Hello", "altcha": "x" * 2049},
        {"message": "Hello", "state": ""},
        {"message": "Hello", "state": None},
        {"message": "Hello", "state": "x" * 400_001},
    ],
)
def test_400_without_a_usable_payload_or_state(agent: MockAgent, body: object) -> None:
    human_check = Mock()
    assert post(agent, body, human_check=human_check)[0].status == 400
    human_check.verify.assert_not_called()
    assert agent.requests == []


@pytest.mark.parametrize(
    "state",
    [
        "a.b",
        signed_state()[:-1],
        signed_state(key="another-key"),
        signed_state(expiresAt=int(NOW.timestamp())),
        signed_state(unrelated=3),
        signed_state(messages=20),
    ],
    ids=["forged", "changed", "another key", "expired", "closed", "full"],
)
def test_400_for_a_state_that_cannot_go_on(agent: MockAgent, state: str) -> None:
    """A solved challenge beside it does not help."""
    response, body = post(agent, {**FIRST, "state": state})
    assert response.status == 400
    assert json.loads(body) == {"detail": "Invalid state"}
    assert agent.requests == []


@pytest.mark.parametrize("message", ["", "  \n ", "x" * 1001, 7, None])
@pytest.mark.parametrize("access", [{"altcha": "payload"}, {"state": signed_state()}])
def test_422_for_a_message_that_breaks_its_rules(
    agent: MockAgent, access: dict[str, str], message: object
) -> None:
    response, body = post(agent, {**access, "message": message})
    assert response.status == 422
    assert json.loads(body) == {"detail": "Invalid message"}
    assert agent.requests == []


def test_422_when_the_message_is_missing(agent: MockAgent) -> None:
    assert post(agent, {"altcha": "payload"})[0].status == 422


def test_the_human_check_is_answered_before_the_message_is_checked(agent: MockAgent) -> None:
    """A bot learns nothing about the field rules."""
    human_check = Mock()
    human_check.verify.return_value = False
    assert post(agent, {**FIRST, "message": ""}, human_check=human_check)[0].status == 400


def test_503_when_the_agent_is_unavailable() -> None:
    agent = Mock(ask=AsyncMock(side_effect=AgentUnavailableError("down")))
    response, body = post(agent, FIRST)
    assert response.status == 503
    assert json.loads(body) == {"detail": "The Agent is unavailable"}


def test_an_error_event_when_the_stream_breaks() -> None:
    agent = MockAgent(DELTA, OSError("connection lost"))
    response, body = post(agent, FIRST)
    assert response.status == 200
    assert body == DELTA + ERROR
    assert agent.closed


def test_an_error_event_when_the_stream_ends_without_an_end() -> None:
    withdrawn = encode_event(WithdrawnEvent()).encode()
    assert post(MockAgent(DELTA + withdrawn), FIRST)[1] == DELTA + withdrawn + ERROR
    assert post(MockAgent(), FIRST)[1] == ERROR


def test_half_an_event_is_never_passed_on() -> None:
    """Else the error event after it would be read as part of it."""
    assert post(MockAgent(DELTA + DONE[:20], OSError()), FIRST)[1] == DELTA + ERROR


def test_events_may_be_cut_anywhere_on_the_way() -> None:
    stream = DELTA + DONE
    chunks = [stream[at : at + 1] for at in range(len(stream))]
    assert post(MockAgent(*chunks), FIRST)[1] == stream


@pytest.mark.parametrize("end", [DONE, ERROR])
def test_nothing_follows_the_end_of_an_answer(end: bytes) -> None:
    assert post(MockAgent(DELTA + end, OSError()), FIRST)[1] == DELTA + end


def test_the_agents_stream_is_closed_when_the_visitor_leaves(agent: MockAgent) -> None:
    async def run() -> None:
        request = ApiRequest(method="POST", path="/api/chat", body=json.dumps(FIRST).encode())
        response = await dispatch(request, mock_dependencies(agent=agent))
        assert not isinstance(response.body, str)
        await anext(response.body)
        await response.body.aclose()

    asyncio.run(run())
    assert agent.closed


def test_the_challenge_wakes_the_agent_without_waiting_for_it(agent: MockAgent) -> None:
    human_check, background = Mock(), []
    human_check.create_challenge.return_value = CHALLENGE
    given = mock_dependencies(
        agent=agent, human_check=human_check, run_in_background=background.append
    )

    async def run() -> ApiResponse:
        response = await dispatch(ApiRequest(method="GET", path="/api/chat/challenge"), given)
        agent.wake.assert_not_awaited()
        await background.pop()
        return response

    response = asyncio.run(run())
    assert response.status == 200
    assert response.headers["cache-control"] == "no-store"
    assert json.loads(str(response.body)) == CHALLENGE.model_dump(by_alias=True, exclude_none=True)
    agent.wake.assert_awaited_once_with()


@pytest.mark.parametrize(("path", "allow"), [("/api/chat/challenge", "GET"), ("/api/chat", "POST")])
def test_other_methods_answer_405(path: str, allow: str) -> None:
    request = ApiRequest(method="PUT", path=path)
    response = asyncio.run(dispatch(request, mock_dependencies()))
    assert response.status == 405
    assert response.headers["allow"] == allow
