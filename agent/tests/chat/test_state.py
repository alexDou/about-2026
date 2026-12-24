"""Contract test: the Agent signs the state the Worker reads, and reads it back."""

import base64
import hmac
import json
from datetime import UTC, datetime, timedelta

import pytest

from app.chat.models import STATE_MAX_LENGTH
from app.chat.state import STATE_LIFETIME, ChatState, StateError, Turn, read_state, sign_state

# Made with openssl, not with our code. The same vector is in backend/tests/chat/test_state.py.
KEY = "test-key"
SIGNED = (
    "eyJ2ZXJzaW9uIjoxLCJjb252ZXJzYXRpb25JZCI6IjNmMmI4YzFlOWQ0YTRmNmI4YTdjNWQyZTFmMGE5YjhjIiwi"
    "ZXhwaXJlc0F0IjoxNzk4MjAwMDAwLCJtZXNzYWdlcyI6MiwidW5yZWxhdGVkIjoxLCJ0dXJucyI6W3sibWVzc2Fn"
    "ZSI6Ikdyw7zDn2UhXG5SZWFjdCBvciBTdmVsdGU_IiwiYW5zd2VyIjoiVGhhdCBkZXBlbmRzIG9uIHRoZSBwcm9q"
    "ZWN0LiJ9XX0.XlBXgDZwpQW0bbkgD-Z5QevKHpjuY0Poc33nl6qQpWI"
)
STATE = ChatState(
    version=1,
    conversation_id="3f2b8c1e9d4a4f6b8a7c5d2e1f0a9b8c",
    expires_at=1798200000,
    messages=2,
    unrelated=1,
    turns=[Turn(message="Grüße!\nReact or Svelte?", answer="That depends on the project.")],
)
BEFORE = datetime.fromtimestamp(1798200000 - 1, UTC)


def signed(payload: object) -> str:
    """A token with a right signature, whatever it carries."""
    raw = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
    body = base64.urlsafe_b64encode(raw).rstrip(b"=")
    signature = hmac.digest(KEY.encode(), body, "sha256")
    return (body + b"." + base64.urlsafe_b64encode(signature).rstrip(b"=")).decode()


FIELDS = {
    "version": 1,
    "conversationId": "abc",
    "expiresAt": 1798200000,
    "messages": 1,
    "unrelated": 0,
    "turns": [],
}


def test_reads_the_shared_vector() -> None:
    assert read_state(SIGNED, KEY, BEFORE) == STATE


def test_a_state_ends_at_its_expiry() -> None:
    with pytest.raises(StateError):
        read_state(SIGNED, KEY, datetime.fromtimestamp(1798200000, UTC))


def test_refuses_another_key() -> None:
    with pytest.raises(StateError):
        read_state(SIGNED, "other-key", BEFORE)


def test_an_empty_key_is_a_setup_error() -> None:
    with pytest.raises(ValueError, match="CHAT_STATE_HMAC_KEY"):
        read_state(SIGNED, "", BEFORE)


@pytest.mark.parametrize(
    "token",
    [
        "",
        ".",
        "abc",
        "Grüße.abc",
        "\ud800.abc",
        SIGNED[1:],
        SIGNED[:-1],
        SIGNED + ".x",
        SIGNED.partition(".")[0] + ".",
        "A" + SIGNED,
    ],
)
def test_refuses_a_changed_token(token: str) -> None:
    with pytest.raises(StateError):
        read_state(token, KEY, BEFORE)


def test_accepts_the_fields_the_refusals_below_start_from() -> None:
    assert read_state(signed(FIELDS), KEY, BEFORE).conversation_id == "abc"


@pytest.mark.parametrize(
    "payload",
    [
        b"not json",
        b"\xff\xfe",
        [],
        {**FIELDS, "version": 2},
        {**FIELDS, "messages": 21},
        {**FIELDS, "messages": 0},
        {**FIELDS, "messages": "1"},
        {**FIELDS, "unrelated": 4},
        {**FIELDS, "unrelated": -1},
        {**FIELDS, "conversationId": ""},
        {**FIELDS, "turns": [{"message": "x", "answer": "y"}] * 21},
        {**FIELDS, "turns": [{"message": "x"}]},
        {**FIELDS, "turns": [{"message": "", "answer": "y"}]},
        {**FIELDS, "turns": [{"message": "x" * 1001, "answer": "y"}]},
        {**FIELDS, "turns": [{"message": "x", "answer": "y" * 2001}]},
        {key: value for key, value in FIELDS.items() if key != "expiresAt"},
    ],
)
def test_refuses_a_signed_state_of_another_shape(payload: object) -> None:
    with pytest.raises(StateError):
        read_state(signed(payload), KEY, BEFORE)


def test_signs_the_shared_vector() -> None:
    assert sign_state(STATE, KEY) == SIGNED


def test_does_not_sign_without_a_key() -> None:
    with pytest.raises(ValueError, match="CHAT_STATE_HMAC_KEY"):
        sign_state(STATE, "")


def test_a_full_conversation_fits_the_limit() -> None:
    turn = Turn(message="\U0001f600" * 1000, answer="\U0001f600" * 2000)
    full = STATE.model_copy(update={"messages": 20, "turns": [turn] * 20})
    token = sign_state(full, KEY)
    assert len(token) <= STATE_MAX_LENGTH
    assert read_state(token, KEY, BEFORE) == full


def test_a_state_lives_for_a_day() -> None:
    assert timedelta(hours=24) == STATE_LIFETIME
