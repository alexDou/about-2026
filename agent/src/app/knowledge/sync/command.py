"""The sync's command line."""

import argparse
import logging
import sys
import traceback
from collections.abc import Mapping, Sequence
from pathlib import Path
from typing import Final

from app.knowledge.embeddings import GeminiEmbeddings
from app.knowledge.store import LOCAL_FOLDER, KnowledgeStore, LocalStore, StoreError
from app.knowledge.sync.bucket_store import BucketStore, open_bucket
from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.page_check import ModelArmorPageCheck
from app.knowledge.sync.site import DEFAULT_SITE
from app.knowledge.sync.sync import sync_knowledge

_BUCKET: Final = "gs://"


def main(arguments: Sequence[str], environment: Mapping[str, str]) -> int:
    parser = argparse.ArgumentParser(description="Builds and publishes the Agent's Knowledge.")
    parser.add_argument("--vault", type=Path, required=True, help="a checkout of the Vault")
    parser.add_argument("--site", type=Path, default=DEFAULT_SITE, help="the message files")
    parser.add_argument(
        "--store", default=str(LOCAL_FOLDER), help="where to publish: a folder or gs://<bucket>"
    )
    options = parser.parse_args(arguments)
    logging.basicConfig(level=logging.WARNING, format="%(message)s")
    logging.getLogger("app").setLevel(logging.INFO)
    try:
        sync_knowledge(
            options.vault,
            options.site,
            _store(options.store),
            GeminiEmbeddings(_setting(environment, "GEMINI_API_KEY")),
            ModelArmorPageCheck(_setting(environment, "MODEL_ARMOR_PROMPT_TEMPLATE")),
        )
    except (SyncError, StoreError, OSError) as error:
        print(f"sync failed: {error}", file=sys.stderr)
        return 1
    except Exception as error:
        # Its text, like a traceback's, could hold what a page says.
        print(f"sync failed: {type(error).__name__} at {_place(error)}", file=sys.stderr)
        return 1
    return 0


def _store(target: str) -> KnowledgeStore:
    if target.startswith(_BUCKET):
        return BucketStore(open_bucket(target.removeprefix(_BUCKET)))
    return LocalStore(Path(target))


def _place(error: Exception) -> str:
    frames = traceback.extract_tb(error.__traceback__)
    return " > ".join(f"{Path(frame.filename).name}:{frame.lineno}" for frame in frames)


def _setting(environment: Mapping[str, str], name: str) -> str:
    value = environment.get(name)
    if not value:
        raise SyncError(f"{name} is not set")
    return value
