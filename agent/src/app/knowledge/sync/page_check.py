"""Model Armor's prompt check on a page: retrieved pages reach the model like a prompt does."""

from typing import Final

from app.knowledge.sync.errors import SyncError
from app.model_armor import ArmorClient, ModelArmor, ModelArmorError

_TIMEOUT_SECONDS: Final = 30


class ModelArmorPageCheck:
    """Raises `SyncError`, also when the check of a page did not fully run."""

    def __init__(self, template: str, client: ArmorClient | None = None) -> None:
        try:
            self._model_armor = ModelArmor(template, _TIMEOUT_SECONDS, client)
        except ModelArmorError as error:
            raise SyncError(str(error)) from error

    def matches(self, text: str) -> list[str]:
        try:
            return self._model_armor.prompt_matches(text)
        except ModelArmorError as error:
            raise SyncError(str(error)) from error
