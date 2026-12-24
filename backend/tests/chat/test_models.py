"""Contract test: the Chat models hold the rules of the frontend's zod schemas
(`frontend/src/services/api/chat-schema.ts`) and of the Agent's models
(`agent/src/app/chat/models.py`)."""

import json

import pytest
from pydantic import ValidationError

from app.chat.models import (
    ALTCHA_MAX_LENGTH,
    ANSWER_MAX_LENGTH,
    CONVERSATION_MAX_MESSAGES,
    MESSAGE_MAX_LENGTH,
    STATE_MAX_LENGTH,
    AgentRequest,
    ChatLimitResponse,
    ChatRequest,
    ChatStatus,
    DeltaEvent,
    DoneEvent,
    ErrorEvent,
    StreamEvent,
    WithdrawnEvent,
    encode_event,
)
from app.http import json_response


def error_types(model: type[ChatRequest] | type[AgentRequest], **body: object) -> dict[str, str]:
    with pytest.raises(ValidationError) as caught:
        model.model_validate({"message": "Hello", **body})
    return {".".join(map(str, e["loc"])): e["type"] for e in caught.value.errors()}


def test_limits_match_the_contract() -> None:
    assert MESSAGE_MAX_LENGTH == 1000
    assert CONVERSATION_MAX_MESSAGES == 20
    assert ANSWER_MAX_LENGTH == 2000
    assert ALTCHA_MAX_LENGTH == 2048
    assert STATE_MAX_LENGTH == 400_000


def test_accepts_a_first_and_a_following_message() -> None:
    first = ChatRequest.model_validate({"message": "Hello", "altcha": "abc"})
    assert first.model_dump() == {"message": "Hello", "altcha": "abc", "state": None}
    following = ChatRequest.model_validate({"message": "And?", "state": "a.b"})
    assert following.model_dump() == {"message": "And?", "altcha": None, "state": "a.b"}


@pytest.mark.parametrize(
    ("field", "limit"),
    [
        ("message", MESSAGE_MAX_LENGTH),
        ("altcha", ALTCHA_MAX_LENGTH),
        ("state", STATE_MAX_LENGTH),
    ],
)
def test_holds_each_limit(field: str, limit: int) -> None:
    request = ChatRequest.model_validate({"message": "Hello", field: "x" * limit})
    assert getattr(request, field) == "x" * limit
    assert error_types(ChatRequest, **{field: "x" * (limit + 1)}) == {field: "string_too_long"}


def test_counts_length_in_code_points_as_zod_does() -> None:
    assert ChatRequest(message="\U0001f600" * 1000).message == "\U0001f600" * 1000
    assert error_types(ChatRequest, message="\U0001f600" * 1001) == {"message": "string_too_long"}


@pytest.mark.parametrize("blank", ["", "   ", "\n\t\r\n", "\u00a0\u3000\ufeff", "\x00\x07"])
def test_rejects_an_empty_message(blank: str) -> None:
    assert error_types(ChatRequest, message=blank) == {"message": "string_too_short"}


@pytest.mark.parametrize("line_break", ["\n", "\r\n", "\r", "\u2028", "\u2029", "\x85"])
def test_a_message_keeps_its_lines(line_break: str) -> None:
    assert ChatRequest(message=f" One{line_break}two\t3\x00 ").message == "One\ntwo 3"


@pytest.mark.parametrize("model", [ChatRequest, AgentRequest])
def test_rejects_an_explicit_null_for_an_optional_field(
    model: type[ChatRequest] | type[AgentRequest],
) -> None:
    assert error_types(model, state=None) == {"state": "string_type"}


def test_the_agent_gets_the_message_and_the_state_only() -> None:
    request = AgentRequest(message="And?", state="a.b")
    assert json.loads(json_response(request).body) == {"message": "And?", "state": "a.b"}
    assert json.loads(json_response(AgentRequest(message="Hello")).body) == {"message": "Hello"}
    assert set(AgentRequest.model_fields) == {"message", "state"}


# The same frames as in agent/tests/chat/test_models.py; the frontend's test reads the same data.
@pytest.mark.parametrize(
    ("event", "frame"),
    [
        (DeltaEvent(text="Grüße\nAlex"), 'event: delta\ndata: {"text":"Grüße\\nAlex"}\n\n'),
        (WithdrawnEvent(), "event: withdrawn\ndata: {}\n\n"),
        (
            DoneEvent(state="a.b", conversation="open", contact=True),
            'event: done\ndata: {"state":"a.b","conversation":"open","contact":true}\n\n',
        ),
        (ErrorEvent(), "event: error\ndata: {}\n\n"),
    ],
)
def test_events_are_sent_as_server_sent_events(event: StreamEvent, frame: str) -> None:
    assert encode_event(event) == frame


@pytest.mark.parametrize("conversation", ["open", "closed", "full"])
def test_done_says_how_the_conversation_stands(conversation: str) -> None:
    done = DoneEvent.model_validate(
        {"state": "a.b", "conversation": conversation, "contact": False}
    )
    assert done.conversation == conversation


def test_done_rejects_another_conversation_status() -> None:
    with pytest.raises(ValidationError):
        DoneEvent.model_validate({"state": "a.b", "conversation": "paused", "contact": False})


def test_status_codes_match_the_contract() -> None:
    assert {status.name: status.value for status in ChatStatus} == {
        "STREAM": 200,
        "REFUSED": 400,
        "INVALID_MESSAGE": 422,
        "LIMIT_REACHED": 429,
        "UNAVAILABLE": 503,
    }


@pytest.mark.parametrize("limit", ["visitor", "site"])
def test_a_reached_limit_says_which(limit: str) -> None:
    body = {"detail": "Limit reached", "limit": limit}
    assert json.loads(json_response(ChatLimitResponse.model_validate(body)).body) == body
