"""Model Armor's prompt check on a page: retrieved pages reach the model like a prompt does."""

import re
from collections.abc import Iterator
from typing import Final, Protocol

from google.api_core.client_options import ClientOptions
from google.api_core.exceptions import GoogleAPIError
from google.auth.exceptions import GoogleAuthError
from google.cloud import modelarmor_v1 as armor

from app.knowledge.sync.errors import SyncError

TIMEOUT_SECONDS: Final = 30

_REGION = re.compile(r"projects/[^/]+/locations/([a-z0-9-]+)/templates/[^/]+")


class ArmorClient(Protocol):
    """The one method of `armor.ModelArmorClient` the check uses."""

    def sanitize_user_prompt(
        self, request: armor.SanitizeUserPromptRequest, *, timeout: float
    ) -> armor.SanitizeUserPromptResponse: ...


class ModelArmorPageCheck:
    def __init__(self, template: str, client: ArmorClient | None = None) -> None:
        self._template = template
        self._client = client or _create_client(template)

    def matches(self, text: str) -> list[str]:
        """Raises `SyncError` when the check did not fully run, as for a text that is too long."""
        request = armor.SanitizeUserPromptRequest(
            name=self._template, user_prompt_data=armor.DataItem(text=text)
        )
        try:
            response = self._client.sanitize_user_prompt(request=request, timeout=TIMEOUT_SECONDS)
        except (GoogleAPIError, GoogleAuthError) as error:
            raise SyncError(f"Model Armor cannot be used: {type(error).__name__}") from error
        result = response.sanitization_result
        if result.invocation_result != armor.InvocationResult.SUCCESS:
            raise SyncError("Model Armor did not run every filter")
        if result.filter_match_state != armor.FilterMatchState.MATCH_FOUND:
            return []
        return [
            name
            for name, found in sorted(result.filter_results.items())
            if "MATCH_FOUND"
            in _states(armor.FilterResult.to_dict(found, use_integers_for_enums=False))
        ] or ["unnamed filter"]


def _create_client(template: str) -> armor.ModelArmorClient:
    region = _REGION.fullmatch(template)
    if region is None:
        raise SyncError("MODEL_ARMOR_PROMPT_TEMPLATE is not a template's full name")
    # A template can only be used at its own region's address.
    endpoint = f"modelarmor.{region[1]}.rep.googleapis.com"
    try:
        return armor.ModelArmorClient(client_options=ClientOptions(api_endpoint=endpoint))
    except GoogleAuthError as error:
        raise SyncError("no Google sign-in for Model Armor") from error


def _states(result: dict) -> Iterator[str]:
    """Every `match_state` of a filter's result: each filter nests its own differently."""
    for name, value in result.items():
        if name == "match_state":
            yield value
        elif isinstance(value, dict):
            yield from _states(value)
