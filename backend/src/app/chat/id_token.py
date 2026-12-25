"""Signs in to Cloud Run as a service account: an assertion signed with the account's private key is
traded at Google for an ID token made out to the Agent.
https://developers.google.com/identity/protocols/oauth2/service-account
"""

import base64
import json
from collections.abc import Awaitable, Callable, Mapping
from datetime import datetime, timedelta
from urllib.parse import urlencode

from pydantic import BaseModel

from app.chat.http_client import NO_ADDRESS, HttpClient

TOKEN_URL = "https://oauth2.googleapis.com/token"  # noqa: S105
ASSERTION_LIFETIME = timedelta(hours=1)
# How long before its expiry a token is replaced.
RENEW_BEFORE = timedelta(minutes=5)

# Signs data with a private key (PKCS #8, DER): RSASSA-PKCS1-v1_5 with SHA-256.
type Sign = Callable[[bytes, bytes], Awaitable[bytes]]


class IdTokenError(Exception):
    """No ID token. The message is safe to log: it shows neither the key nor a token."""


class _ServiceAccountKey(BaseModel):
    client_email: str
    private_key: str


class _TokenResponse(BaseModel):
    id_token: str


class _Claims(BaseModel):
    exp: int


class GoogleIdToken:
    """Gives the current ID token. Lives as long as the Worker's isolate, so the token is reused
    across requests. Two requests at once may each fetch one: a request cannot wait for another
    one's connection in a Worker."""

    def __init__(
        self,
        http: HttpClient,
        sign: Sign,
        clock: Callable[[], datetime],
        service_account_key: str,
        audience: str,
    ):
        self._http = http
        self._sign = sign
        self._clock = clock
        self._service_account_key = service_account_key
        self._audience = audience
        self._token = ""
        self._renew_at: datetime | None = None

    async def __call__(self) -> str:
        """Raises `IdTokenError`."""
        now = self._clock()
        if self._renew_at is None or now >= self._renew_at:
            assertion = await self._assertion(now)
            token = await self._trade(assertion)
            self._renew_at = _expiry(token, now) - RENEW_BEFORE
            self._token = token
        return self._token

    async def _assertion(self, now: datetime) -> str:
        try:
            key = _ServiceAccountKey.model_validate_json(self._service_account_key)
            private_key = _der(key.private_key)
        except ValueError:
            # Without the cause: its text quotes the key.
            raise IdTokenError("AGENT_SERVICE_ACCOUNT_KEY is not a service account key") from None
        claims = {
            "iss": key.client_email,
            "sub": key.client_email,
            "aud": TOKEN_URL,
            "target_audience": self._audience,
            "iat": int(now.timestamp()),
            "exp": int((now + ASSERTION_LIFETIME).timestamp()),
        }
        unsigned = f"{_encode_json({'alg': 'RS256', 'typ': 'JWT'})}.{_encode_json(claims)}"
        try:
            signature = await self._sign(private_key, unsigned.encode())
        except Exception as error:
            raise IdTokenError("The service account key cannot sign") from error
        return f"{unsigned}.{_encode(signature)}"

    async def _trade(self, assertion: str) -> str:
        form = {
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": assertion,
        }
        try:
            response = await self._http.fetch(
                TOKEN_URL,
                method="POST",
                headers={**NO_ADDRESS, "content-type": "application/x-www-form-urlencoded"},
                body=urlencode(form),
            )
            body = b"".join([chunk async for chunk in response.stream()])
        except Exception as error:
            raise IdTokenError("Google's token endpoint cannot be reached") from error
        if response.status != 200:
            raise IdTokenError(f"Google's token endpoint answered {response.status}")
        try:
            return _TokenResponse.model_validate_json(body).id_token
        except ValueError:
            raise IdTokenError("Google's token endpoint sent no ID token") from None


def _expiry(token: str, now: datetime) -> datetime:
    """Read from the token, not checked: it came straight from Google."""
    try:
        claims = token.split(".")[1]
        padded = claims + "=" * (-len(claims) % 4)
        exp = _Claims.model_validate_json(base64.urlsafe_b64decode(padded)).exp
        return datetime.fromtimestamp(exp, now.tzinfo)
    except IndexError, ValueError:
        raise IdTokenError("Google's ID token cannot be read") from None


def _der(pem: str) -> bytes:
    lines = [line for line in pem.split("\n") if not line.startswith("-----")]
    return base64.b64decode("".join(lines), validate=True)


def _encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _encode_json(part: Mapping[str, object]) -> str:
    return _encode(json.dumps(part).encode())
