---
# portfolio-324t
title: 'Unit 6: Interview'
status: in-progress
type: epic
priority: normal
created_at: 2026-11-06T20:27:21Z
updated_at: 2026-12-10T09:44:06Z
parent: portfolio-4ur0
---

Build the Agent's Knowledge through a long, thorough text Interview of the Owner by Claude Opus 5.5, covering all 36 Takeovers, Skills, experience, hobbies. Spec: docs_src/specs/units.md#unit-6-interview.

Open: how it runs and where answers land.

## Decisions

- Source: the Agent's Knowledge comes from the Owner's Obsidian knowledge base (a private, living GitHub repo), not from a long interview. An interview covers only the gaps the knowledge base leaves.
- Delivery: a sync step copies the selected pages into the Agent's own storage whenever the knowledge base changes. The Worker holds no credentials to the knowledge base.
- Scope: work and personal topics (Hobbies, interests), not tech only. Trading is out entirely.
- What counts as a gap: the Owner's approach, vision, past work and how they would do things. Questions answered by documentation get pointed to the docs; general tech knowledge (Python GIL, Node.js event loop) gets a brief answer plus a pointer to read more online. These need no Knowledge, so they are no gaps. The exact answer policy is settled in Unit 7.

## Checklist

- [x] Page list: which knowledge-base pages the Agent gets, approved by the Owner
- [ ] Gap list: Takeovers, Skills, Roles, Hobbies and interests checked against the approved pages
- [ ] Spec `docs_src/specs/units.md#unit-6-interview` rewritten to the decisions above


## Page list (approved)

The sync takes every page in the knowledge base's distilled folders: `concepts/` and `wiki/{concepts,entities,recipes,comparisons,queries}/`. Engineering, health, nutrition and recipes are all in.

Not synced:

- `wiki/concepts/hermes-environment.md` (VPS operations, trading tools).
- Raw sources and intake (`wiki/raw/`, `articles/`, `videos/`). Their content reaches the Agent through the distilled pages.
- Vault meta and tooling (`VAULT.md`, `SCHEMA.md`, `wiki/SCHEMA.md`, `wiki/index.md`, `concepts/index.md`, `wiki/log.md`, `scripts/`).
