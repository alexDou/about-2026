"""The page check as the sync uses it; the check itself is in `tests/test_model_armor.py`."""

from types import SimpleNamespace

import pytest
from google.api_core.exceptions import ServiceUnavailable

from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.page_check import ModelArmorPageCheck

TEMPLATE = "projects/p/locations/europe-west1/templates/chat-prompt"


def test_a_failed_check_stops_the_sync() -> None:
    def fail(**_: object) -> None:
        raise ServiceUnavailable("down")

    check = ModelArmorPageCheck(TEMPLATE, SimpleNamespace(sanitize_user_prompt=fail))
    with pytest.raises(SyncError, match="ServiceUnavailable"):
        check.matches("Kafka is a log.")


def test_a_template_name_without_a_region_is_refused() -> None:
    with pytest.raises(SyncError, match="chat-prompt"):
        ModelArmorPageCheck("chat-prompt")
