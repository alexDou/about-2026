"""Signing in as a service account, with Google and the signature mocked."""

import asyncio
import base64
import json
from datetime import datetime, timedelta
from urllib.parse import parse_qs

import pytest

from app.chat.id_token import GoogleIdToken, IdTokenError
from tests.chat.mock_http import MockHttp, MockResponse
from tests.mocks import NOW

EMAIL = "worker@project.iam.gserviceaccount.com"
AUDIENCE = "https://agent.example"
SECRET = base64.b64encode(b"private key").decode()
KEY = json.dumps(
    {
        "type": "service_account",
        "client_email": EMAIL,
        "private_key": f"-----BEGIN PRIVATE KEY-----\n{SECRET}\n-----END PRIVATE KEY-----\n",
    }
)


def encode(part: object) -> str:
    return base64.urlsafe_b64encode(json.dumps(part).encode()).rstrip(b"=").decode()


def decode(part: str) -> bytes:
    return base64.urlsafe_b64decode(part + "=" * (-len(part) % 4))


def google(expires_at: datetime, name: str = "token") -> tuple[MockResponse, str]:
    """Google's answer, and the ID token in it."""
    claims = encode({"exp": int(expires_at.timestamp()), "name": name})
    token = f"{encode({'alg': 'RS256'})}.{claims}.signature"
    body = json.dumps({"id_token": token}).encode()
    return MockResponse(200, body[:10], body[10:]), token


class Clock:
    def __init__(self) -> None:
        self.now = NOW

    def __call__(self) -> datetime:
        return self.now


async def sign(private_key: bytes, data: bytes) -> bytes:
    return b"signed with " + private_key


def source(http: MockHttp, clock: Clock | None = None, key: str = KEY) -> GoogleIdToken:
    return GoogleIdToken(http, sign, clock or Clock(), service_account_key=key, audience=AUDIENCE)


def test_trades_a_signed_assertion_for_an_id_token() -> None:
    answer, token = google(NOW + timedelta(hours=1))
    http = MockHttp(answer)
    assert asyncio.run(source(http)()) == token

    [call] = http.calls
    assert (call.method, call.url) == ("POST", "https://oauth2.googleapis.com/token")
    assert call.headers["content-type"] == "application/x-www-form-urlencoded"
    assert call.headers["cf-connecting-ip"] == "0.0.0.0"  # noqa: S104
    form = parse_qs(call.body or "")
    assert form["grant_type"] == ["urn:ietf:params:oauth:grant-type:jwt-bearer"]
    header, claims, signature = form["assertion"][0].split(".")
    assert json.loads(decode(header)) == {"alg": "RS256", "typ": "JWT"}
    assert json.loads(decode(claims)) == {
        "iss": EMAIL,
        "sub": EMAIL,
        "aud": "https://oauth2.googleapis.com/token",
        "target_audience": AUDIENCE,
        "iat": int(NOW.timestamp()),
        "exp": int((NOW + timedelta(hours=1)).timestamp()),
    }
    assert decode(signature) == b"signed with private key"


def test_reuses_the_token_until_shortly_before_it_expires() -> None:
    first, first_token = google(NOW + timedelta(hours=1), "first")
    second, second_token = google(NOW + timedelta(hours=2), "second")
    http, clock = MockHttp(first, second), Clock()
    id_token = source(http, clock)
    assert asyncio.run(id_token()) == first_token
    clock.now = NOW + timedelta(minutes=50)
    assert asyncio.run(id_token()) == first_token
    assert len(http.calls) == 1
    clock.now = NOW + timedelta(minutes=59)
    assert asyncio.run(id_token()) == second_token


@pytest.mark.parametrize(
    "answer",
    [
        MockResponse(400, b'{"error": "invalid_grant"}'),
        MockResponse(200, b"not json"),
        MockResponse(200, b"{}"),
        MockResponse(200, b'{"id_token": "no-token"}'),
        OSError("no connection"),
    ],
    ids=["refused", "not json", "no token", "not a token", "no connection"],
)
def test_no_usable_answer_is_an_error_and_is_not_remembered(
    answer: MockResponse | Exception,
) -> None:
    good, token = google(NOW + timedelta(hours=1))
    id_token = source(MockHttp(answer, good))
    with pytest.raises(IdTokenError):
        asyncio.run(id_token())
    assert asyncio.run(id_token()) == token


@pytest.mark.parametrize(
    "key",
    [
        "not json",
        "[]",
        json.dumps({"client_email": EMAIL}),
        json.dumps({"client_email": EMAIL, "private_key": "s3cret"}),
    ],
)
def test_a_broken_key_is_an_error_that_does_not_show_it(key: str) -> None:
    http = MockHttp()
    with pytest.raises(IdTokenError) as caught:
        asyncio.run(source(http, key=key)())
    assert "s3cret" not in str(caught.value)
    assert http.calls == []
