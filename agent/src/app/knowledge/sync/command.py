"""The sync's command line."""

import argparse
import logging
import sys
from collections.abc import Mapping, Sequence
from pathlib import Path
from typing import Final

from app.knowledge.embeddings import GeminiEmbeddings
from app.knowledge.store import LocalStore
from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.page_check import ModelArmorPageCheck
from app.knowledge.sync.site import DEFAULT_SITE
from app.knowledge.sync.sync import sync_knowledge

DEFAULT_STORE: Final = Path(__file__).parents[4] / ".knowledge"


def main(arguments: Sequence[str], environment: Mapping[str, str]) -> int:
    parser = argparse.ArgumentParser(description="Builds and publishes the Agent's Knowledge.")
    parser.add_argument("--vault", type=Path, required=True, help="a checkout of the Vault")
    parser.add_argument("--site", type=Path, default=DEFAULT_SITE, help="the message files")
    parser.add_argument("--store", type=Path, default=DEFAULT_STORE, help="where to publish")
    options = parser.parse_args(arguments)
    logging.basicConfig(level=logging.WARNING, format="%(message)s")
    logging.getLogger("app").setLevel(logging.INFO)
    try:
        sync_knowledge(
            options.vault,
            options.site,
            LocalStore(options.store),
            GeminiEmbeddings(_setting(environment, "GEMINI_API_KEY")),
            ModelArmorPageCheck(_setting(environment, "MODEL_ARMOR_PROMPT_TEMPLATE")),
        )
    except (SyncError, OSError) as error:
        print(f"sync failed: {error}", file=sys.stderr)
        return 1
    return 0


def _setting(environment: Mapping[str, str], name: str) -> str:
    value = environment.get(name)
    if not value:
        raise SyncError(f"{name} is not set")
    return value
