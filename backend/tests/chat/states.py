"""Signs states for the tests, as the Agent does."""

import base64
import hmac
import json

KEY = "test-key"
FIELDS = {
    "version": 1,
    "conversationId": "abc",
    "expiresAt": 1798200000,
    "messages": 1,
    "unrelated": 0,
    "turns": [],
}


def signed(payload: object, key: str = KEY) -> str:
    """A token with a right signature, whatever it carries."""
    raw = payload if isinstance(payload, bytes) else json.dumps(payload).encode()
    body = base64.urlsafe_b64encode(raw).rstrip(b"=")
    signature = hmac.digest(key.encode(), body, "sha256")
    return (body + b"." + base64.urlsafe_b64encode(signature).rstrip(b"=")).decode()


def signed_state(key: str = KEY, **fields: object) -> str:
    """The state of an open Conversation, except for the given fields."""
    return signed({**FIELDS, **fields}, key)
