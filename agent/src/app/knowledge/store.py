"""Where the published Knowledge files live: a folder, on Cloud Run the mounted bucket (ADR 0007).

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
    """The store cannot be read. The message names the problem, for the log."""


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
        try:
            return _Pointer.model_validate_json(pointer).versions
        except ValidationError as error:
            raise StoreError("the pointer is damaged") from error

    def fetch(self, version: KnowledgeVersion, target: Path) -> None:
        try:
            shutil.copyfile(self.folder / version.file, target)
        except FileNotFoundError as error:
            raise StoreError(f"{version.file} is missing") from error
        except OSError as error:
            raise StoreError(f"{version.file} cannot be read") from error
        if _file_hash(target) != version.sha256:
            target.unlink()
            raise StoreError(f"{version.file} does not have the published hash")

    def publish(self, path: Path) -> KnowledgeVersion:
        earlier = self.versions()
        self.folder.mkdir(parents=True, exist_ok=True)
        incoming = self.folder / "incoming"
        try:
            shutil.copyfile(path, incoming)
            metadata = validate_knowledge(incoming)
            sha256 = _file_hash(incoming)
            name = f"knowledge-{metadata.built_at:%Y%m%dT%H%M%S}-{sha256[:12]}.sqlite"
            version = KnowledgeVersion(file=name, sha256=sha256)
            _write_through(incoming)
            incoming.replace(self.folder / name)
        finally:
            incoming.unlink(missing_ok=True)
        kept = [version, *(old for old in earlier if old != version)][:KEPT_VERSIONS]
        self._move_pointer(kept)
        self._remove_all_but(kept)
        return version

    def _move_pointer(self, versions: list[KnowledgeVersion]) -> None:
        new = self.folder / f"{POINTER}.new"
        new.write_text(_Pointer(versions=versions).model_dump_json(indent=2))
        _write_through(new)
        new.replace(self.folder / POINTER)

    def _remove_all_but(self, versions: list[KnowledgeVersion]) -> None:
        names = {version.file for version in versions}
        for path in self.folder.glob("knowledge-*.sqlite"):
            if path.name not in names:
                path.unlink()


def _file_hash(path: Path) -> str:
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def _write_through(path: Path) -> None:
    """To the disk itself, so a power loss cannot leave a name for half a file."""
    with path.open("rb+") as file:
        os.fsync(file.fileno())
