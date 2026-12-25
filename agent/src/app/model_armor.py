"""Model Armor's checks on a prompt and on a model's response."""

import re
from collections.abc import Iterator
from functools import cache
from typing import Final, Protocol

from google.api_core.client_options import ClientOptions
from google.api_core.exceptions import GoogleAPIError, ServiceUnavailable
from google.api_core.retry import Retry, if_exception_type
from google.auth.exceptions import GoogleAuthError
from google.cloud import modelarmor_v1 as armor

_REGION: Final = re.compile(r"projects/[^/]+/locations/([a-z0-9-]+)/templates/[^/]+")

# Otherwise prompt injection is looked for in English only. The templates have it on as well.
_EVERY_LANGUAGE: Final = armor.MultiLanguageDetectionMetadata(enable_multi_language_detection=True)


class ModelArmorError(Exception):
    """The text was not fully checked. The message holds nothing of it."""


class ArmorClient(Protocol):
    """The two methods of `armor.ModelArmorClient` the checks use."""

    def sanitize_user_prompt(
        self, request: armor.SanitizeUserPromptRequest, *, timeout: float, retry: Retry
    ) -> armor.SanitizeUserPromptResponse: ...

    def sanitize_model_response(
        self, request: armor.SanitizeModelResponseRequest, *, timeout: float, retry: Retry
    ) -> armor.SanitizeModelResponseResponse: ...


class ModelArmor:
    """One template. Threads can share it."""

    def __init__(
        self, template: str, timeout_seconds: float, client: ArmorClient | None = None
    ) -> None:
        """Raises `ModelArmorError`."""
        self._template = template
        self._timeout = timeout_seconds
        # The client's own retry goes on for a minute, whatever the timeout.
        self._retry = Retry(
            predicate=if_exception_type(ServiceUnavailable), timeout=timeout_seconds
        )
        self._client = client or _client(_region(template))

    def prompt_matches(self, text: str) -> list[str]:
        """The names of the filters that found something; none for a harmless text.

        Raises `ModelArmorError` when the check did not fully run, as for a text that is too long.
        """
        request = armor.SanitizeUserPromptRequest(
            name=self._template,
            user_prompt_data=armor.DataItem(text=text),
            multi_language_detection_metadata=_EVERY_LANGUAGE,
        )
        try:
            response = self._client.sanitize_user_prompt(
                request=request, timeout=self._timeout, retry=self._retry
            )
        except (GoogleAPIError, GoogleAuthError) as error:
            raise _unusable(error) from error
        return _matches(response.sanitization_result)

    def response_matches(self, text: str) -> list[str]:
        """Like `prompt_matches`, for what a model wrote."""
        request = armor.SanitizeModelResponseRequest(
            name=self._template,
            model_response_data=armor.DataItem(text=text),
            multi_language_detection_metadata=_EVERY_LANGUAGE,
        )
        try:
            response = self._client.sanitize_model_response(
                request=request, timeout=self._timeout, retry=self._retry
            )
        except (GoogleAPIError, GoogleAuthError) as error:
            raise _unusable(error) from error
        return _matches(response.sanitization_result)


def _region(template: str) -> str:
    region = _REGION.fullmatch(template)
    if region is None:
        raise ModelArmorError(f"not the full name of a Model Armor template: {template}")
    return region[1]


@cache
def _client(region: str) -> armor.ModelArmorClient:
    """One for all templates of a region: connecting and signing in takes seconds."""
    # A template can only be used at its own region's address.
    endpoint = f"modelarmor.{region}.rep.googleapis.com"
    try:
        return armor.ModelArmorClient(client_options=ClientOptions(api_endpoint=endpoint))
    except GoogleAuthError as error:
        raise ModelArmorError("no Google sign-in for Model Armor") from error


def _unusable(error: Exception) -> ModelArmorError:
    return ModelArmorError(f"Model Armor cannot be used: {type(error).__name__}")


def _matches(result: armor.SanitizationResult) -> list[str]:
    if result.invocation_result != armor.InvocationResult.SUCCESS:
        raise ModelArmorError("Model Armor did not run every filter")
    if result.filter_match_state != armor.FilterMatchState.MATCH_FOUND:
        return []
    return [
        name
        for name, found in sorted(result.filter_results.items())
        if "MATCH_FOUND" in _states(armor.FilterResult.to_dict(found, use_integers_for_enums=False))
    ] or ["unnamed filter"]


def _states(result: dict) -> Iterator[str]:
    """Every `match_state` of a filter's result: each filter nests its own differently."""
    for name, value in result.items():
        if name == "match_state":
            yield value
        elif isinstance(value, dict):
            yield from _states(value)
