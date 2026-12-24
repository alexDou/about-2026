"""Builds the Knowledge file from the Vault and the Panel content, and publishes it (Unit 7.2).

Whatever goes wrong before the store moves its pointer leaves the live file as it was.
"""

import logging
import tempfile
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Final, Protocol

import sqlite_vec

from app.knowledge.embeddings import EmbeddingError
from app.knowledge.store import KnowledgeStore, StoreError
from app.knowledge.sync.chunks import split_page
from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.knowledge_file import (
    EmbeddedChunk,
    LiveKnowledge,
    hash_of,
    read_content,
    read_live,
    text_to_check,
    write_file,
)
from app.knowledge.sync.page import Page
from app.knowledge.sync.site import read_site
from app.knowledge.sync.vault import read_commit, read_vault
from app.knowledge.validator import KnowledgeError, validate_knowledge

# Model Armor slows down sharply above this (portfolio-m19f).
PARALLEL_CHECKS: Final = 4
PARALLEL_EMBEDDINGS: Final = 16

log = logging.getLogger(__name__)


class Embeddings(Protocol):
    def embed_text(self, title: str, text: str) -> list[float]:
        """Raises `EmbeddingError`."""


class PageCheck(Protocol):
    def matches(self, text: str) -> list[str]:
        """The names of the filters that found something; none for a harmless page.

        Raises `SyncError` when the check did not fully run.
        """


def sync_knowledge(
    vault: Path, site: Path, store: KnowledgeStore, embeddings: Embeddings, check: PageCheck
) -> None:
    """Raises `SyncError`."""
    commit = read_commit(vault)
    pages = [*read_site(site), *read_vault(vault)]
    with tempfile.TemporaryDirectory() as folder:
        live = _live_knowledge(store, Path(folder) / "live.sqlite")
        unchecked = [page for page in pages if _text_to_check(page) not in live.checked]
        unembedded = [page for page in pages if hash_of(page) not in live.chunks]
        log.info("%d pages: %d to check, %d to embed", len(pages), len(unchecked), len(unembedded))
        _check_pages(unchecked, check)
        chunks = live.chunks | _embed_pages(unembedded, embeddings)
        path = Path(folder) / "new.sqlite"
        write_file(path, commit, pages, chunks)
        if read_content(path) == live.content:
            # Publishing it again would only push an older version out of the store.
            log.info("nothing changed, the live file stays")
            return
        try:
            version = store.publish(path)
        except (KnowledgeError, StoreError) as error:
            raise SyncError(f"the new file was not published: {error}") from error
    log.info("published %s", version.file)


def _live_knowledge(store: KnowledgeStore, copy: Path) -> LiveKnowledge:
    try:
        versions = store.versions()
    except StoreError as error:
        # Publishing would fail too, after every page is paid for.
        raise SyncError(f"the store cannot be used: {error}") from error
    if not versions:
        return LiveKnowledge()
    try:
        store.fetch(versions[0], copy)
        # Also refuses another embedding model, dimension or chunking.
        validate_knowledge(copy)
    except (KnowledgeError, StoreError) as error:
        log.warning("rebuilding everything, the live file cannot be used: %s", error)
        return LiveKnowledge()
    return read_live(copy)


def _text_to_check(page: Page) -> str:
    return text_to_check(page.title, page.source, page.tags, page.text)


def _check_pages(pages: list[Page], check: PageCheck) -> None:
    found = _for_each(pages, lambda page: check.matches(_text_to_check(page)), PARALLEL_CHECKS)
    refused = [
        f"{page.id} ({', '.join(matches)})"
        for page, matches in zip(pages, found, strict=True)
        if matches
    ]
    if refused:
        raise SyncError(f"refused by Model Armor: {', '.join(refused)}")


def _embed_pages(pages: list[Page], embeddings: Embeddings) -> dict[str, list[EmbeddedChunk]]:
    def embed(page: Page) -> list[EmbeddedChunk]:
        return [
            (text, sqlite_vec.serialize_float32(embeddings.embed_text(page.title, text)))
            for text in split_page(page.text)
        ]

    embedded = _for_each(pages, embed, PARALLEL_EMBEDDINGS)
    return {hash_of(page): chunks for page, chunks in zip(pages, embedded, strict=True)}


def _for_each[T](pages: list[Page], work: Callable[[Page], T], parallel: int) -> list[T]:
    """Runs the work on every page. Raises `SyncError` naming the page it failed on."""

    def named(page: Page) -> T:
        try:
            return work(page)
        except (SyncError, EmbeddingError) as error:
            raise SyncError(f"{page.id}: {error}") from error

    with ThreadPoolExecutor(parallel) as pool:
        try:
            return list(pool.map(named, pages))
        except BaseException:
            # The first failure ends the sync: don't pay for the calls still waiting.
            pool.shutdown(cancel_futures=True)
            raise
