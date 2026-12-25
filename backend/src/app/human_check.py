"""The human check: an ALTCHA v2 proof of work, self-hosted (no third party, no cookies).

The backend hands out a challenge signed with `ALTCHA_HMAC_KEY`; the widget solves it in the browser
and sends the payload with the Contact request or with a Conversation's first message, and the
backend verifies it.
"""

from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta
from typing import Final

import altcha
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from app.http import ApiResponse, json_response

ALGORITHM = "PBKDF2/SHA-256"
# Iterations of the key derivation: what verifying one payload costs the Worker, and about
# 256 times that what solving one costs the browser. Unit 8 tunes it against the CPU budget.
COST = 2000
CHALLENGE_LIFETIME = timedelta(minutes=5)
# The most characters a payload may hold. A solved one is about 600.
ALTCHA_MAX_LENGTH: Final = 2048

# PBKDF2 with SHA-256, of a password, a salt, the iterations and the length of the key in bytes.
# Passed in: Python in a Worker has no `hashlib.pbkdf2_hmac`, which needs OpenSSL.
type DeriveKey = Callable[[bytes, bytes, int, int], Awaitable[bytes]]


class ChallengeParameters(BaseModel):
    """The parameters of an ALTCHA v2 challenge, in the library's camelCase JSON."""

    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True)

    algorithm: str
    cost: int
    key_length: int
    key_prefix: str
    nonce: str
    salt: str
    expires_at: int
    key_signature: str | None = None


class ChallengeResponse(BaseModel):
    """What both `/challenge` routes answer: an ALTCHA v2 challenge signed with
    `ALTCHA_HMAC_KEY`."""

    parameters: ChallengeParameters
    signature: str


def challenge_response(challenge: ChallengeResponse) -> ApiResponse:
    # One challenge per request: it must never be served twice from a cache.
    return json_response(challenge, headers={"cache-control": "no-store"})


class AltchaHumanCheck:
    """The `HumanCheck` the Worker uses, wrapping the `altcha` library."""

    def __init__(self, hmac_key: str, clock: Callable[[], datetime], pbkdf2: DeriveKey):
        self._hmac_key = hmac_key
        self._clock = clock
        self._pbkdf2 = pbkdf2

    def _key(self) -> str:
        # Checked where it is used, not when built: the entry builds this for every request, and
        # a missing secret must not take `/api/health` down with the routes that need it.
        if not self._hmac_key:
            raise ValueError("ALTCHA_HMAC_KEY is not set")
        return self._hmac_key

    def create_challenge(self) -> ChallengeResponse:
        challenge = altcha.create_challenge(
            ALGORITHM,
            COST,
            expires_at=self._clock() + CHALLENGE_LIFETIME,
            hmac_secret=self._key(),
        )
        return ChallengeResponse.model_validate(challenge.to_dict())

    async def verify(self, payload: str) -> bool:
        """Whether `payload` is a challenge signed by us, unexpired and solved.

        The library cannot wait for a key, so it is asked twice: first for what to derive, which it
        says only once everything else holds, then for its verdict on the derived key."""
        asked: list[tuple[bytes, bytes, int, int]] = []

        def ask(parameters: altcha.ChallengeParameters, salt: bytes, password: bytes) -> bytes:
            asked.append((password, salt, parameters.cost, parameters.key_length))
            return b""

        altcha.verify_solution(payload, self._key(), ask)
        if not asked:
            return False
        key = await self._pbkdf2(*asked[0])
        return altcha.verify_solution(payload, self._key(), lambda *_: key).verified
