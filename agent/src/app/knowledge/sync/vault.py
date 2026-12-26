"""Reads the Vault's pages (the list is in Unit 6 of the spec)."""

import re
import shutil
import subprocess
from collections.abc import Iterable
from datetime import date
from pathlib import Path, PurePosixPath
from typing import Final, NamedTuple

from ruamel.yaml import YAML
from ruamel.yaml.error import YAMLError

from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.language import detect_language
from app.knowledge.sync.page import Page

COVERS: Final = "experiences"
FOLDERS: Final = (
    "concepts",
    COVERS,
    "wiki/concepts",
    "wiki/entities",
    "wiki/recipes",
    "wiki/comparisons",
    "wiki/queries",
)
# By name, so moving one of them does not publish it.
LEFT_OUT: Final = frozenset({"index", "hermes-environment"})

_FRONT_MATTER = re.compile(r"---\n(.*?\n)---\n(.*)", re.DOTALL)
_TITLE = re.compile(r"\s*# +(.+)\n?")
_BOLD_LINE = re.compile(r"\*\*(Source|Date|Type):\*\*(.*)")
_LINK = re.compile(r"\[\[([^\]|#\\]+)[^\]]*\]\]")


def is_cover(page: Page) -> bool:
    return page.id.startswith(f"{COVERS}/")


def read_commit(vault: Path) -> str:
    """The commit the pages are from. Raises `SyncError` when they differ from it."""
    folders = (f":(glob){name}/**/*.md" for name in FOLDERS)
    if _git(vault, "status", "--porcelain", "--ignored", "--untracked-files=all", "--", *folders):
        raise SyncError("the Vault has pages that are not committed")
    return _git(vault, "rev-parse", "HEAD")


def read_vault(vault: Path) -> list[Page]:
    paths = {
        path.relative_to(vault).with_suffix("").as_posix(): path
        for folder in FOLDERS
        for path in sorted((vault / folder).rglob("*.md"))
        if path.stem not in LEFT_OUT
    }
    pages = [_read_page(page_id, path, paths) for page_id, path in paths.items()]
    if not any(is_cover(page) for page in pages):
        raise SyncError(f"no Covers in {vault / COVERS}")
    return pages


def _read_page(page_id: str, path: Path, known: Iterable[str]) -> Page:
    try:
        raw = path.read_text(encoding="utf-8")
        parsed = _parse_front_matter(raw) if raw.startswith("---\n") else _parse_bold_lines(raw)
    except UnicodeDecodeError as error:
        raise SyncError(f"{page_id}: not UTF-8") from error
    except ValueError as error:
        raise SyncError(f"{page_id}: {error}") from error
    if not parsed.title:
        raise SyncError(f"{page_id}: no title")
    if not parsed.text:
        raise SyncError(f"{page_id}: no text")
    return Page(
        id=page_id,
        title=parsed.title,
        text=parsed.text,
        language=detect_language(parsed.text),
        tags=parsed.tags,
        source=parsed.source,
        updated=parsed.updated,
        related=_related(page_id, raw, known),
    )


class _Parsed(NamedTuple):
    """What both page formats hold."""

    title: str
    text: str
    tags: frozenset[str]
    source: str | None
    updated: str | None


def _parse_front_matter(raw: str) -> _Parsed:
    parts = _FRONT_MATTER.fullmatch(raw)
    if parts is None:
        raise ValueError("the front matter does not end")
    try:
        # YAML 1.2, as Obsidian reads it: an address with a "?" is valid inside a list.
        front = YAML(typ="safe", pure=True).load(parts[1])
    except YAMLError as error:
        raise ValueError("the front matter is not valid YAML") from error
    if not isinstance(front, dict):
        raise ValueError("the front matter has no fields")
    heading, text = _split_title(parts[2])
    sources = (*_values(front.get("source_url")), *_values(front.get("sources")))
    links = [source for source in sources if source.startswith("https://")]
    return _Parsed(
        title=str(front.get("title") or heading),
        text=text,
        tags=frozenset((*_values(front.get("tags")), *_values(front.get("type")))),
        source=", ".join(dict.fromkeys(links)) or None,
        updated=_date(front.get("updated") or front.get("created")),
    )


def _parse_bold_lines(raw: str) -> _Parsed:
    title, body = _split_title(raw)
    head, rule, rest = body.partition("\n---\n")
    found: dict[str, str] = {}
    other_lines = []
    for line in (head if rule else "").splitlines():
        if field := _BOLD_LINE.fullmatch(line.strip()):
            found[field[1]] = field[2].strip()
        else:
            other_lines.append(line)
    if rule:
        other = "\n".join(other_lines).strip()
        body = f"{other}\n\n---\n\n{rest.strip()}" if other else rest
    return _Parsed(
        title=title,
        text=body.strip(),
        tags=frozenset(_values(found.get("Type"))),
        source=found.get("Source") or None,
        updated=_date(found.get("Date")),
    )


def _values(value: object) -> list[str]:
    """A field that may be missing, a single value or a list."""
    values = value if isinstance(value, list) else [value]
    return [str(item) for item in values if item]


def _split_title(text: str) -> tuple[str, str]:
    heading = _TITLE.match(text)
    return (heading[1].strip(), text[heading.end() :].strip()) if heading else ("", text.strip())


def _date(value: object) -> str | None:
    if not value:
        return None
    try:
        return date.fromisoformat(str(value)).isoformat()
    except ValueError as error:
        # Without the value: the message goes into a log, which holds no text of a page.
        raise ValueError("its date is not a date") from error


def _related(page_id: str, raw: str, known: Iterable[str]) -> frozenset[str]:
    """Links resolve inside their own part of the Vault; the others lead nowhere (its VAULT.md)."""
    part = PurePosixPath(page_id).parts[0]
    targets = {target.strip() for target in _LINK.findall(raw)}
    return frozenset(
        other
        for other in known
        if other != page_id
        and other.startswith(f"{part}/")
        and any(f"/{other}".endswith(f"/{target}") for target in targets)
    )


def _git(vault: Path, *arguments: str) -> str:
    program = shutil.which("git")
    if program is None:
        raise SyncError("git is not installed")
    result = subprocess.run(  # noqa: S603 (fixed arguments, no shell)
        [program, "-C", str(vault), *arguments], capture_output=True, text=True, check=False
    )
    if result.returncode != 0:
        raise SyncError(f"{vault} is not a git checkout with a commit")
    return result.stdout.strip()
