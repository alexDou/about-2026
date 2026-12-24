"""A small Vault and small Panel content for the sync's tests."""

import json
import shutil
import subprocess
from pathlib import Path

COVER = """# Build or buy

**Source:** Owner
**Date:** 2026-12-19
**Type:** experience

---

I buy when it fits.
"""

CLEAN = """# Clean Architecture

**Source:** "Clean Architecture" (2017)
**Author:** Robert C. Martin
**Type:** book

---

## Core

See `[[concepts/onion-architecture]]`, [[solid|the principles]], [[ideas/composio#Use]],
[[clean-architecture]], [[kefir]] and [[never-written]].
"""

KEFIR = """---
title: "Kefir: a drink"
created: 2026-09-01
updated: 2026-09-04
type: entity
tags: [health, nutrition]
sources: [raw/videos/reel.md, https://example.com/watch?v=kefir]
---

# Kefir

Good for the gut, see [[garlic]] and [[hermes-environment]].
"""

GARLIC = """---
title: Garlic
updated: 2026-09-05
type: entity
tags: [health]
sources: [raw/videos/reel.md]
---

# Garlic

Der Knoblauch ist gut für das Herz und wird mit dem Essen gegessen.
"""


def simple(title: str) -> str:
    return f"# {title}\n\n**Type:** concept\n\n---\n\nAll about the {title}.\n"


VAULT = {
    "experiences/2026-12-19-build-or-buy.md": COVER,
    "concepts/clean-architecture.md": CLEAN,
    "concepts/onion-architecture.md": simple("Onion Architecture"),
    "concepts/solid.md": simple("SOLID"),
    "concepts/ideas/composio.md": simple("Composio"),
    "wiki/entities/kefir.md": KEFIR,
    "wiki/entities/garlic.md": GARLIC,
    # Never synced.
    "concepts/index.md": simple("Concept index"),
    "wiki/concepts/hermes-environment.md": simple("Hermes"),
    "wiki/raw/reel.md": simple("Raw reel"),
    "wiki/index.md": simple("Wiki index"),
    "wiki/log.md": simple("Log"),
    "articles/article.md": simple("Article"),
    "videos/video.md": simple("Video"),
    "VAULT.md": simple("Vault map"),
    "SCHEMA.md": simple("Schema"),
}

VAULT_IDS = {
    "experiences/2026-12-19-build-or-buy",
    "concepts/clean-architecture",
    "concepts/onion-architecture",
    "concepts/solid",
    "concepts/ideas/composio",
    "wiki/entities/kefir",
    "wiki/entities/garlic",
}

ABOUT = {
    "about.name": "Alexander Durnev",
    "about.headline": "Senior Engineer.",
    "about.credo": "Fell for the web.",
    "about.bio.personal": "Based in Germany.",
    "about.bio.professional": "Full-stack by trade.",
    "about.badge.fullTime.text": "FULL-TIME",
    "about.badge.fullTime.title": "Open to a permanent position.",
    "about.education.degree": "Marketing",
    "about.education.school": "State University",
    "about.education.place": "Moscow",
    "about.education.year": "2002",
    "about.education.business": "Business shapes how I engineer.",
    "about.heading.hobbies": "Hobbies",
    "about.hobby.1.name": "Sport",
    "about.hobby.1.text": "I run.",
    # Texts of the interface, beside the content.
    "about.language.line": "name: level",
    "about.role.line": "company, period, place",
    "about.language.german.name": "German",
    "about.language.german.level": "good working knowledge",
    "about.language.german.cefr": "B2",
    "about.language.russian.name": "Russian",
    "about.language.russian.level": "native",
    "about.role.1.title": "Technical Lead",
    "about.role.1.company": "Shop SE",
    "about.role.1.period": "2022 - 2026",
    "about.role.1.place": "Germany",
    "about.role.1.highlight.1": "Application. I led it.",
    "about.role.1.highlight.2": "Results. One million in revenue.",
    "about.role.1.technologies": "React, Node.js",
    "about.role.2.title": "Developer",
    "about.role.2.company": "Bets GmbH",
    "about.role.2.period": "2019 - 2022",
    "about.role.2.place": "Germany",
    "about.role.2.intro": "I joined during a rewrite.",
    "about.role.2.highlight.1": "Frontend. We built it.",
    "about.role.2.highlight.2": "Result. Loved by every customer.",
    "about.role.2.highlight.10": "Tenth thing.",
    "about.role.2.highlight.9": "Ninth thing.",
    "about.role.2.technologies": "React",
}

SKILLS = {
    "skills.skill.kafka.name": "Kafka",
    "skills.skill.kafka.overview": "Used for events.",
    "skills.certificate.testdomePython.title": "Python",
    "skills.certificate.testdomePython.ranking": "Top 10%",
    "skills.issuer.testdome": "TestDome",
    "skills.copied": "Copied",
}

TAKEOVERS = {
    "what-i-do.benefits": "Benefits",
    "what-i-do.takeover.refactoring.title": "Refactoring",
    "what-i-do.takeover.refactoring.description": "I clean up code.",
    "what-i-do.takeover.mentoring.title": "Mentoring",
    "what-i-do.takeover.mentoring.description": "I teach.",
    "what-i-do.takeover.mentoring.benefits": "Faster teams.",
}

CONTACT = {
    "contact.remote": "Remote, worldwide",
    "contact.notice": "Used only to reply.",
}

SITE_IDS = {
    "site/profile",
    "site/credo",
    "site/hobbies",
    "site/roles/1",
    "site/roles/2",
    "site/skills/kafka",
    "site/certificates",
    "site/takeovers/refactoring",
    "site/takeovers/mentoring",
    "site/contact",
}


def write_pages(folder: Path, pages: dict[str, str]) -> None:
    for name, text in pages.items():
        path = folder / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)


def commit(vault: Path) -> str:
    git(vault, "add", "-A")
    git(vault, "commit", "-qm", "Change", "--allow-empty")
    return git(vault, "rev-parse", "HEAD")


def git(vault: Path, *arguments: str) -> str:
    program = shutil.which("git")
    assert program
    identity = ("-c", "user.name=Test", "-c", "user.email=test@example.com")
    signing = ("-c", "commit.gpgsign=false")
    return subprocess.run(  # noqa: S603 (fixed arguments)
        [program, "-C", str(vault), *identity, *signing, *arguments],
        check=True,
        capture_output=True,
        text=True,
    ).stdout.strip()


def create_vault(folder: Path) -> Path:
    write_pages(folder, VAULT)
    git(folder, "init", "-q")
    commit(folder)
    return folder


def write_messages(folder: Path, name: str, messages: dict[str, str]) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    parsed = {key: [{"type": 0, "value": text}] for key, text in messages.items()}
    (folder / f"{name}.json").write_text(json.dumps(parsed))


def create_site(folder: Path) -> Path:
    write_messages(folder, "about", ABOUT)
    write_messages(folder, "skills", SKILLS)
    write_messages(folder, "what-i-do", TAKEOVERS)
    write_messages(folder, "contact", CONTACT)
    return folder
