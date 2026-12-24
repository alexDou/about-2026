"""A page on its way into the Knowledge file, from the Vault or from the Panel content."""

from dataclasses import dataclass


@dataclass(frozen=True, kw_only=True)
class Page:
    id: str
    title: str
    text: str
    language: str
    tags: frozenset[str] = frozenset()
    source: str | None = None
    updated: str | None = None
    related: frozenset[str] = frozenset()
