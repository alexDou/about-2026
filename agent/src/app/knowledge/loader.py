"""Loads the live Knowledge file at startup, or the newest earlier one that can be used."""

import logging
from pathlib import Path
from typing import NamedTuple

from app.knowledge.search import Knowledge
from app.knowledge.store import KnowledgeStore, StoreError
from app.knowledge.validator import KnowledgeError, KnowledgeMetadata, validate_knowledge

log = logging.getLogger(__name__)


class KnowledgeUnavailableError(Exception):
    """The store has no file the Agent can use."""


class LoadedKnowledge(NamedTuple):
    knowledge: Knowledge
    metadata: KnowledgeMetadata


def load_knowledge(store: KnowledgeStore, folder: Path) -> LoadedKnowledge:
    """Copies the file into `folder`, which must outlive it. Raises `KnowledgeUnavailableError`."""
    try:
        versions = store.versions()
    except StoreError as error:
        raise KnowledgeUnavailableError(str(error)) from error
    for version in versions:
        path = folder / version.file
        try:
            store.fetch(version, path)
            metadata = validate_knowledge(path)
        except (StoreError, KnowledgeError) as error:
            log.error("Knowledge file %s cannot be used: %s", version.file, error)
            continue
        log.info("Knowledge file %s, Vault commit %s", version.file, metadata.vault_commit)
        return LoadedKnowledge(Knowledge(path), metadata)
    raise KnowledgeUnavailableError("no published Knowledge file can be used")
