"""The store in the Cloud Storage bucket that Cloud Run mounts for the Agent (ADR 0007).

Same files as in `LocalStore`. Every upload replaces an object as a whole, so moving the pointer
last keeps the live version until the new one is complete.
"""

import logging
from collections.abc import Iterable, Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Final, Protocol

from google.api_core.exceptions import GoogleAPIError, PreconditionFailed
from google.auth.exceptions import GoogleAuthError
from google.cloud import storage
from google.cloud.storage.exceptions import DataCorruption
from requests import RequestException

from app.knowledge.store import (
    POINTER,
    KnowledgeVersion,
    StoreError,
    check_hash,
    name_version,
    parse_pointer,
    pointer_text,
    versions_to_keep,
)

# Cloud Storage refuses an upload that does not arrive as it was sent.
_CHECKSUM: Final = "crc32c"
# The generation of an object that does not exist.
_NONE: Final = 0

log = logging.getLogger(__name__)


class Blob(Protocol):
    """What the store uses of `storage.Blob`."""

    name: str
    generation: int | None

    def download_as_bytes(self, *, if_generation_match: int | None) -> bytes: ...
    def download_to_filename(self, filename: str) -> None: ...
    def upload_from_filename(self, filename: str, *, checksum: str) -> None: ...
    def upload_from_string(
        self, data: str, *, content_type: str, if_generation_match: int, checksum: str
    ) -> None: ...
    def delete(self) -> None: ...


class Bucket(Protocol):
    """What the store uses of `storage.Bucket`."""

    def get_blob(self, name: str) -> Blob | None: ...
    def blob(self, name: str) -> Blob: ...
    def list_blobs(self, *, prefix: str) -> Iterable[Blob]: ...


def open_bucket(name: str) -> Bucket:
    """Signs in to Google. Raises `StoreError`."""
    with _store_errors("the bucket"):
        return storage.Client().bucket(name)


class BucketStore:
    def __init__(self, bucket: Bucket) -> None:
        self._bucket = bucket

    def versions(self) -> list[KnowledgeVersion]:
        return self._read_pointer()[0]

    def fetch(self, version: KnowledgeVersion, target: Path) -> None:
        with _store_errors(version.file):
            self._bucket.blob(version.file).download_to_filename(str(target))
        check_hash(version, target)

    def publish(self, path: Path) -> KnowledgeVersion:
        earlier, generation = self._read_pointer()
        version = name_version(path)
        with _store_errors(version.file):
            self._bucket.blob(version.file).upload_from_filename(str(path), checksum=_CHECKSUM)
        kept = versions_to_keep(version, earlier)
        self._move_pointer(kept, generation)
        self._remove_all_but(kept)
        return version

    def _read_pointer(self) -> tuple[list[KnowledgeVersion], int]:
        """The versions, and the pointer's generation: it changes with every move."""
        with _store_errors("the pointer"):
            blob = self._bucket.get_blob(POINTER)
            if blob is None:
                return [], _NONE
            generation = blob.generation or _NONE
            text = blob.download_as_bytes(if_generation_match=generation)
        return parse_pointer(text), generation

    def _move_pointer(self, versions: list[KnowledgeVersion], generation: int) -> None:
        with _store_errors("the pointer"):
            try:
                self._bucket.blob(POINTER).upload_from_string(
                    pointer_text(versions),
                    content_type="application/json",
                    if_generation_match=generation,
                    checksum=_CHECKSUM,
                )
            except PreconditionFailed as error:
                raise StoreError("another sync has published in the meantime") from error

    def _remove_all_but(self, versions: list[KnowledgeVersion]) -> None:
        names = {version.file for version in versions}
        try:
            with _store_errors("an old file"):
                for blob in self._bucket.list_blobs(prefix="knowledge-"):
                    if blob.name not in names:
                        blob.delete()
        except StoreError as error:
            # The new version is live already, and the next publish tries again.
            log.warning("old files stay in the bucket: %s", error)


@contextmanager
def _store_errors(what: str) -> Iterator[None]:
    """Turns the library's errors into a `StoreError` without their text."""
    try:
        yield
    except (GoogleAPIError, GoogleAuthError, RequestException, DataCorruption) as error:
        raise StoreError(f"{what} cannot be used: {type(error).__name__}") from error
