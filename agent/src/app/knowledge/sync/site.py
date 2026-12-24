"""Turns the Panel content (the frontend's message files) into pages."""

import json
import re
from collections.abc import Iterable, Iterator
from pathlib import Path
from typing import Final

from app.knowledge.sync.errors import SyncError
from app.knowledge.sync.page import Page

LANGUAGE: Final = "en"
DEFAULT_SITE: Final = Path(__file__).parents[5] / "frontend/src/i18n" / LANGUAGE
AREAS: Final = ("about", "skills", "what-i-do", "contact")
PROFILE_ID: Final = "site/profile"

# Achievements and commercial results never reach the Agent. In a Role they are the highlights
# with such a label; a Certificate's ranking is not read at all.
_RESULT = re.compile(r"(Results?|Outcomes?|Achievements?)\b\s*[.:]", re.IGNORECASE)
# Money, percentages and millions: the mark of a result that nobody labelled.
_FIGURE = re.compile(r"[€$£]\s*\d|\d\s*(%|€|EUR\b|USD\b|million\b|billion\b)", re.IGNORECASE)


def read_site(folder: Path) -> list[Page]:
    messages = _Messages(folder)
    return [
        _profile(messages),
        _page("site/credo", "Credo", messages["about.credo"], "about"),
        _page("site/hobbies", messages["about.heading.hobbies"], _hobbies(messages), "about"),
        *_roles(messages),
        *_skills(messages),
        _page("site/certificates", "Certificates", _certificates(messages), "certificate"),
        *_takeovers(messages),
        _page("site/contact", "Contact", _contact(messages), "contact"),
    ]


class _Messages:
    """The texts of the message files by id. A missing one raises `SyncError` with its name."""

    def __init__(self, folder: Path) -> None:
        self._parsed: dict[str, list] = {}
        for area in AREAS:
            path = folder / f"{area}.json"
            try:
                self._parsed |= json.loads(path.read_text(encoding="utf-8"))
            except (OSError, ValueError) as error:
                raise SyncError(f"{path} cannot be read") from error

    def __getitem__(self, message_id: str) -> str:
        if message_id not in self._parsed:
            raise SyncError(f"Panel content without {message_id}")
        parts = self._parsed[message_id]
        # FormatJS's parsed form: type 0 is text. Placeholders belong to the interface's texts.
        if any(part["type"] != 0 for part in parts):
            raise SyncError(f"{message_id} is not plain text")
        return "".join(part["value"] for part in parts)

    def get(self, message_id: str) -> str | None:
        return self[message_id] if message_id in self._parsed else None

    def text_names(self, prefix: str) -> list[str]:
        """The single messages under the prefix, numbers in their order."""
        return _in_order({name for name in self._under(prefix) if "." not in name})

    def group_names(self, prefix: str) -> list[str]:
        """The groups of messages under the prefix, numbers in their order.

        A single message there (`about.role.line`) is a text of the interface, not a group.
        """
        return _in_order({name.split(".")[0] for name in self._under(prefix) if "." in name})

    def _under(self, prefix: str) -> Iterator[str]:
        return (
            message_id.removeprefix(prefix)
            for message_id in self._parsed
            if message_id.startswith(prefix)
        )


def _in_order(names: Iterable[str]) -> list[str]:
    return sorted(names, key=lambda name: (int(name) if name.isdigit() else 0, name))


def _page(page_id: str, title: str, text: str, tag: str) -> Page:
    return Page(
        id=page_id,
        title=title,
        text=text,
        language=LANGUAGE,
        tags=frozenset({"site", tag}),
        source="Portfolio site",
    )


def _list(items: Iterator[str]) -> str:
    return "\n".join(f"- {item}" for item in items)


def _paragraphs(*parts: str | None) -> str:
    return "\n\n".join(part for part in parts if part)


def _profile(messages: _Messages) -> Page:
    """The main site facts, which are always in the prompt."""
    badges = (
        messages[f"about.badge.{name}.title"] for name in messages.group_names("about.badge.")
    )
    languages = (_language(messages, name) for name in messages.group_names("about.language."))
    roles = (
        f"{messages[f'about.role.{number}.title']}, {_role_line(messages, number)}"
        for number in messages.group_names("about.role.")
    )
    education = ", ".join(
        messages[f"about.education.{name}"] for name in ("degree", "school", "place", "year")
    )
    text = _paragraphs(
        messages["about.headline"],
        messages["about.bio.professional"],
        messages["about.bio.personal"],
        "## Availability",
        _list(badges),
        "## Languages",
        _list(languages),
        "## Education",
        education,
        messages["about.education.business"],
        "## Roles",
        _list(roles),
    )
    return _page(PROFILE_ID, messages["about.name"], text, "about")


def _language(messages: _Messages, name: str) -> str:
    prefix = f"about.language.{name}"
    cefr = messages.get(f"{prefix}.cefr")
    line = f"{messages[f'{prefix}.name']}: {messages[f'{prefix}.level']}"
    return f"{line} ({cefr})" if cefr else line


def _role_line(messages: _Messages, number: str) -> str:
    return ", ".join(
        messages[f"about.role.{number}.{name}"] for name in ("company", "period", "place")
    )


def _roles(messages: _Messages) -> Iterator[Page]:
    for number in messages.group_names("about.role."):
        prefix = f"about.role.{number}"
        text = _paragraphs(
            _role_line(messages, number),
            messages.get(f"{prefix}.intro"),
            *_highlights(messages, f"{prefix}.highlight."),
            f"Technologies: {messages[f'{prefix}.technologies']}",
        )
        title = f"{messages[f'{prefix}.title']} at {messages[f'{prefix}.company']}"
        yield _page(f"site/roles/{number}", title, text, "role")


def _highlights(messages: _Messages, prefix: str) -> Iterator[str]:
    for position in messages.text_names(prefix):
        highlight = messages[f"{prefix}{position}"]
        if _RESULT.match(highlight):
            continue
        if _FIGURE.search(highlight):
            raise SyncError(
                f'{prefix}{position} reads like a result: start it with "Results." to leave it out'
            )
        yield highlight


def _hobbies(messages: _Messages) -> str:
    return _paragraphs(
        *(
            f"{messages[f'about.hobby.{number}.name']}: {messages[f'about.hobby.{number}.text']}"
            for number in messages.group_names("about.hobby.")
        )
    )


def _skills(messages: _Messages) -> Iterator[Page]:
    for name in messages.group_names("skills.skill."):
        prefix = f"skills.skill.{name}"
        title, text = messages[f"{prefix}.name"], messages[f"{prefix}.overview"]
        yield _page(f"site/skills/{name}", title, text, "skill")


def _certificates(messages: _Messages) -> str:
    issuers = messages.text_names("skills.issuer.")

    def line(name: str) -> str:
        # A Certificate's id starts with its issuer's.
        issuer = next((issuer for issuer in issuers if name.startswith(issuer)), None)
        if issuer is None:
            raise SyncError(f"the Certificate {name} has no issuer")
        title = messages[f"skills.certificate.{name}.title"]
        return f"{title} ({messages[f'skills.issuer.{issuer}']})"

    return _list(line(name) for name in messages.group_names("skills.certificate."))


def _takeovers(messages: _Messages) -> Iterator[Page]:
    for name in messages.group_names("what-i-do.takeover."):
        prefix = f"what-i-do.takeover.{name}"
        benefits = messages.get(f"{prefix}.benefits")
        text = _paragraphs(
            messages[f"{prefix}.description"],
            f"{messages['what-i-do.benefits']}: {benefits}" if benefits else None,
        )
        yield _page(f"site/takeovers/{name}", messages[f"{prefix}.title"], text, "takeover")


def _contact(messages: _Messages) -> str:
    return _paragraphs(messages["contact.remote"], messages["contact.notice"])
