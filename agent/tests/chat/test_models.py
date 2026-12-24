"""Contract test: the Agent's models match the Worker's (`backend/src/app/chat/models.py`, tested in
`backend/tests/chat/test_models.py`)."""

import pytest
from pydantic import ValidationError

from app.chat.models import (
    ANSWER_MAX_LENGTH,
    CONVERSATION_MAX_MESSAGES,
    MESSAGE_MAX_LENGTH,
    STATE_MAX_LENGTH,
    AgentRequest,
    DeltaEvent,
    DoneEvent,
    ErrorEvent,
    StreamEvent,
    WithdrawnEvent,
    encode_event,
)


def error_types(body: dict[str, object]) -> dict[str, str]:
    with pytest.raises(ValidationError) as caught:
        AgentRequest.model_validate(body)
    return {".".join(map(str, e["loc"])): e["type"] for e in caught.value.errors()}


def test_limits_match_the_contract() -> None:
    assert MESSAGE_MAX_LENGTH == 1000
    assert CONVERSATION_MAX_MESSAGES == 20
    assert ANSWER_MAX_LENGTH == 2000
    assert STATE_MAX_LENGTH == 400_000


def test_reads_what_the_worker_sends() -> None:
    first = AgentRequest.model_validate_json('{"message":"Hello"}')
    assert (first.message, first.state) == ("Hello", None)
    following = AgentRequest.model_validate_json('{"message":"One\\ntwo","state":"a.b"}')
    assert (following.message, following.state) == ("One\ntwo", "a.b")
    assert set(AgentRequest.model_fields) == {"message", "state"}


@pytest.mark.parametrize(
    ("body", "errors"),
    [
        ({}, {"message": "missing"}),
        ({"message": ""}, {"message": "string_too_short"}),
        ({"message": "x" * 1001}, {"message": "string_too_long"}),
        ({"message": "x", "state": None}, {"state": "string_type"}),
        ({"message": "x", "state": ""}, {"state": "string_too_short"}),
        ({"message": "x", "state": "x" * 400_001}, {"state": "string_too_long"}),
    ],
)
def test_refuses_what_the_worker_never_sends(
    body: dict[str, object], errors: dict[str, str]
) -> None:
    assert error_types(body) == errors


# The same frames as in backend/tests/chat/test_models.py.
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
