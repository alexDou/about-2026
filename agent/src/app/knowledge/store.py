"""Where the published Knowledge files live: a folder, on Cloud Run the mounted bucket (ADR 0007).

The sync publishes to the bucket itself (`sync/bucket_store.py`).

A small pointer names the live file and the ones before it, each with its hash. Moving the pointer
is what publishes a file, so a reader sees the old version or the new one, never half of one.
"""

import hashlib
import os
import shutil
from pathlib import Path
from typing import Annotated, Final, Protocol

from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.knowledge.validator import validate_knowledge

KEPT_VERSIONS: Final = 3
POINTER: Final = "current.json"
LOCAL_FOLDER: Final = Path(__file__).parents[3] / ".knowledge"


class StoreError(Exception):
    """The store cannot be used. The message names the problem, for the log."""


class KnowledgeVersion(BaseModel):
    model_config = ConfigDict(frozen=True)

    file: Annotated[str, Field(pattern=r"^knowledge-[0-9A-Za-z-]+\.sqlite$")]
    sha256: Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]


class _Pointer(BaseModel):
    versions: list[KnowledgeVersion]


class KnowledgeStore(Protocol):
    def versions(self) -> list[KnowledgeVersion]:
        """The live version first, then the ones before it. Raises `StoreError`."""

    def fetch(self, version: KnowledgeVersion, target: Path) -> None:
        """Copies a version to `target` once its hash is checked. Raises `StoreError`."""

    def publish(self, path: Path) -> KnowledgeVersion:
        """Makes the file the live version.

        Raises `KnowledgeError` or `StoreError`, and then the live version stays.
        """


class LocalStore:
    def __init__(self, folder: Path) -> None:
        self.folder = folder

    def versions(self) -> list[KnowledgeVersion]:
        try:
            pointer = (self.folder / POINTER).read_bytes()
        except FileNotFoundError:
            return []
        except OSError as error:
            raise StoreError("the pointer cannot be read") from error
        return parse_pointer(pointer)

    def fetch(self, version: KnowledgeVersion, target: Path) -> None:
        try:
            shutil.copyfile(self.folder / version.file, target)
        except FileNotFoundError as error:
            raise StoreError(f"{version.file} is missing") from error
        except OSError as error:
            raise StoreError(f"{version.file} cannot be read") from error
        check_hash(version, target)

    def publish(self, path: Path) -> KnowledgeVersion:
        earlier = self.versions()
        self.folder.mkdir(parents=True, exist_ok=True)
        incoming = self.folder / "incoming"
        try:
            shutil.copyfile(path, incoming)
            version = name_version(incoming)
            _write_through(incoming)
            incoming.replace(self.folder / version.file)
        finally:
            incoming.unlink(missing_ok=True)
        kept = versions_to_keep(version, earlier)
        self._move_pointer(kept)
        self._remove_all_but(kept)
        return version

    def _move_pointer(self, versions: list[KnowledgeVersion]) -> None:
        new = self.folder / f"{POINTER}.new"
        new.write_text(pointer_text(versions))
        _write_through(new)
        new.replace(self.folder / POINTER)

    def _remove_all_but(self, versions: list[KnowledgeVersion]) -> None:
        names = {version.file for version in versions}
        for path in self.folder.glob("knowledge-*.sqlite"):
            if path.name not in names:
                path.unlink()


def parse_pointer(text: bytes) -> list[KnowledgeVersion]:
    """Raises `StoreError`."""
    try:
        return _Pointer.model_validate_json(text).versions
    except ValidationError as error:
        raise StoreError("the pointer is damaged") from error


def pointer_text(versions: list[KnowledgeVersion]) -> str:
    return _Pointer(versions=versions).model_dump_json(indent=2)


def name_version(path: Path) -> KnowledgeVersion:
    """What a file is published as, once it is checked. Raises `KnowledgeError`."""
    metadata = validate_knowledge(path)
    sha256 = _file_hash(path)
    name = f"knowledge-{metadata.built_at:%Y%m%dT%H%M%S}-{sha256[:12]}.sqlite"
    return KnowledgeVersion(file=name, sha256=sha256)


def versions_to_keep(
    new: KnowledgeVersion, earlier: list[KnowledgeVersion]
) -> list[KnowledgeVersion]:
    return [new, *(old for old in earlier if old != new)][:KEPT_VERSIONS]


def check_hash(version: KnowledgeVersion, copy: Path) -> None:
    """Deletes a copy that is not what was published. Raises `StoreError`."""
    if _file_hash(copy) != version.sha256:
        copy.unlink()
        raise StoreError(f"{version.file} does not have the published hash")


def _file_hash(path: Path) -> str:
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def _write_through(path: Path) -> None:
    """To the disk itself, so a power loss cannot leave a name for half a file."""
    with path.open("rb+") as file:
        os.fsync(file.fileno())
