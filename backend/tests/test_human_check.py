"""The human check against the `altcha` library's own solver: a payload it solved passes, a
tampered, expired or malformed one does not. And the contract of the challenge."""

import asyncio
import base64
import hashlib
import json
from datetime import UTC, datetime, timedelta
from unittest.mock import AsyncMock

import altcha
import pytest
from pydantic import ValidationError

from app.http import json_response
from app.human_check import (
    CHALLENGE_LIFETIME,
    AltchaHumanCheck,
    ChallengeParameters,
    ChallengeResponse,
    DeriveKey,
)

KEY = "test-hmac-key"
NOW = datetime.now(UTC)


async def pbkdf2(password: bytes, salt: bytes, iterations: int, length: int) -> bytes:
    """Python's own, which the Workers runtime does not have."""
    return hashlib.pbkdf2_hmac("sha256", password, salt, iterations, length)


def check(
    key: str = KEY, now: datetime | None = None, derive: DeriveKey = pbkdf2
) -> AltchaHumanCheck:
    return AltchaHumanCheck(hmac_key=key, clock=lambda: now or NOW, pbkdf2=derive)


def passes(human_check: AltchaHumanCheck, payload: str) -> bool:
    return asyncio.run(human_check.verify(payload))


def solved_payload(human_check: AltchaHumanCheck) -> dict:
    """What the widget sends back: the challenge as handed out, plus the library's solution."""
    response = human_check.create_challenge()
    challenge = altcha.Challenge.from_dict(response.model_dump(by_alias=True, exclude_none=True))
    solution = altcha.solve_challenge(challenge)
    assert solution is not None
    return altcha.Payload(challenge, solution).to_dict()


def encode(payload: object) -> str:
    return base64.b64encode(json.dumps(payload).encode()).decode()


def test_the_challenge_matches_the_contract_and_expires() -> None:
    response = check().create_challenge()
    assert isinstance(response, ChallengeResponse)
    wire = response.model_dump(by_alias=True, exclude_none=True)
    assert set(wire) == {"parameters", "signature"}
    assert set(wire["parameters"]) == {
        "algorithm",
        "cost",
        "keyLength",
        "keyPrefix",
        "nonce",
        "salt",
        "expiresAt",
    }
    assert response.parameters.expires_at == int((NOW + CHALLENGE_LIFETIME).timestamp())


def test_every_challenge_is_new() -> None:
    human_check = check()
    first, second = human_check.create_challenge(), human_check.create_challenge()
    assert first.parameters.nonce != second.parameters.nonce
    assert first.signature != second.signature


def test_a_payload_the_library_solved_passes() -> None:
    human_check = check()
    assert passes(human_check, encode(solved_payload(human_check))) is True


def test_a_payload_signed_with_another_key_fails() -> None:
    payload = encode(solved_payload(check(key="another-key")))
    assert passes(check(), payload) is False


def test_a_tampered_challenge_fails() -> None:
    human_check = check()
    payload = solved_payload(human_check)
    payload["challenge"]["parameters"]["cost"] = 1
    assert passes(human_check, encode(payload)) is False


def test_a_tampered_signature_fails() -> None:
    human_check = check()
    payload = solved_payload(human_check)
    payload["challenge"]["signature"] = "0" * 64
    assert passes(human_check, encode(payload)) is False


def test_a_wrong_solution_fails() -> None:
    human_check = check()
    payload = solved_payload(human_check)
    payload["solution"]["counter"] += 1
    assert passes(human_check, encode(payload)) is False


def test_an_unsigned_challenge_fails() -> None:
    human_check = check()
    payload = solved_payload(human_check)
    del payload["challenge"]["signature"]
    assert passes(human_check, encode(payload)) is False


def test_an_expired_challenge_fails() -> None:
    issued = NOW - CHALLENGE_LIFETIME - timedelta(minutes=1)
    issuing = check(now=issued)
    assert passes(check(), encode(solved_payload(issuing))) is False


@pytest.mark.parametrize(
    "payload",
    [
        "",
        "not base64!",
        base64.b64encode(b"not json").decode(),
        encode([]),
        encode("text"),
        encode({}),
        encode({"challenge": 1, "solution": 2}),
        encode({"challenge": {"parameters": []}, "solution": {}}),
    ],
)
def test_a_malformed_payload_fails(payload: str) -> None:
    assert passes(check(), payload) is False


def test_a_solved_challenge_is_checked_without_the_librarys_own_derivation(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The Workers runtime has no `hashlib.pbkdf2_hmac`."""
    payload, native = encode(solved_payload(check())), hashlib.pbkdf2_hmac
    monkeypatch.delattr(hashlib, "pbkdf2_hmac")

    async def derive(password: bytes, salt: bytes, iterations: int, length: int) -> bytes:
        return native("sha256", password, salt, iterations, length)

    assert passes(check(derive=derive), payload) is True


def test_only_our_own_unexpired_challenge_costs_a_derivation() -> None:
    derive = AsyncMock(side_effect=pbkdf2)
    human_check = check(derive=derive)
    tampered = solved_payload(human_check)
    tampered["challenge"]["parameters"]["cost"] = 1_000_000
    expired = solved_payload(check(now=NOW - CHALLENGE_LIFETIME - timedelta(minutes=1)))
    foreign = solved_payload(check(key="another-key"))
    for payload in (tampered, expired, foreign, {}):
        assert passes(human_check, encode(payload)) is False
    derive.assert_not_awaited()


def test_a_missing_key_is_refused_where_it_is_used_not_when_built() -> None:
    human_check = check(key="")
    with pytest.raises(ValueError, match="ALTCHA_HMAC_KEY"):
        human_check.create_challenge()
    with pytest.raises(ValueError, match="ALTCHA_HMAC_KEY"):
        passes(human_check, "payload")


CHALLENGE_JSON = {
    "parameters": {
        "algorithm": "PBKDF2/SHA-256",
        "cost": 5000,
        "keyLength": 32,
        "keyPrefix": "00",
        "nonce": "359789ddd71a7f311103bab530dfe498",
        "salt": "efa12180eee8848e8cd0af47bf12c4b0",
        "expiresAt": 1795179859,
    },
    "signature": "c6ab2614258fd40c2b41339078d1742fc641f91c581e63f2ed2dabf2f1bf7a1e",
}


def test_challenge_serializes_to_the_altcha_v2_json() -> None:
    challenge = ChallengeResponse.model_validate(CHALLENGE_JSON)
    response = json_response(challenge)
    assert json.loads(response.body) == CHALLENGE_JSON


def test_challenge_carries_the_key_signature_when_there_is_one() -> None:
    parameters = {**CHALLENGE_JSON["parameters"], "keySignature": "ab12"}
    challenge = ChallengeResponse.model_validate({**CHALLENGE_JSON, "parameters": parameters})
    assert json.loads(json_response(challenge).body)["parameters"]["keySignature"] == "ab12"


@pytest.mark.parametrize(
    "field", ["algorithm", "cost", "keyLength", "keyPrefix", "nonce", "salt", "expiresAt"]
)
def test_challenge_parameters_require_every_contract_field(field: str) -> None:
    parameters = {k: v for k, v in CHALLENGE_JSON["parameters"].items() if k != field}
    with pytest.raises(ValidationError):
        ChallengeParameters.model_validate(parameters)
