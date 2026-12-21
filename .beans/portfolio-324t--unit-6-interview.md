---
# portfolio-324t
title: 'Unit 6: Interview'
status: completed
type: epic
priority: normal
created_at: 2026-11-06T20:27:21Z
updated_at: 2026-12-21T15:30:52Z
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
- [x] Gap list: Takeovers, Skills, Roles, Hobbies and interests checked against the approved pages
- [x] Where gap answers land, decided with the Owner
- [x] Gaps filled: short interview on the gap list only
- [x] Spec `docs_src/specs/units.md#unit-6-interview` rewritten to the decisions above


## Page list (approved)

The sync takes every page in the knowledge base's distilled folders: `concepts/` and `wiki/{concepts,entities,recipes,comparisons,queries}/`. Engineering, health, nutrition and recipes are all in.

Not synced:

- `wiki/concepts/hermes-environment.md` (VPS operations, trading tools).
- Raw sources and intake (`wiki/raw/`, `articles/`, `videos/`). Their content reaches the Agent through the distilled pages.
- Vault meta and tooling (`VAULT.md`, `SCHEMA.md`, `wiki/SCHEMA.md`, `wiki/index.md`, `concepts/index.md`, `wiki/log.md`, `scripts/`).


## Gap list

The Agent's Knowledge has two sources: the site content (Takeovers, Skills, Roles, Bio, credo, Education, Hobbies) and the knowledge base. Both checked; the gaps fall in five areas:

- (A) approach and vision across topics;
- (B) the past work behind each Takeover;
- (C) Roles beyond the site;
- (D) the reasons and own projects behind the Skills;
- (E) Hobbies and interests.

The knowledge base holds no first-person content. Where one of its pages states a stance (spec-driven planning with agents, monolith-first, deterministic checks over steering), the Agent needs the Owner's own stance before using it.


## Covers

The gaps are covers: topics of the Owner's approach, each answered once by the Owner. The Agent offers a fitting cover after a brief answer (policy recorded in portfolio-h69y). The covers live in the knowledge base's `experiences/` folder, added to the synced folders.


## Progress

- All 15 covers are in the knowledge base (`experiences/`), approved by the Owner: development process, working with AI agents, build or buy, evolving a running system, where data lives, contracts, frontend at scale, quality and safety in production, AI inside products, picking up new technologies, working in a team, from business need to product, my path, life outside work, health and nutrition.
- Enough for the beta. Places, art and music, languages and the Agent's limits on health are left out for now. MVP questions lead to the prototypes in "picking up new technologies".
- Writing rule for covers: keep to the Owner's line, written as professional prose, checked with the humanizer skill. Sentences start from the technology or the problem; "I" only where avoiding it would cripple the phrase. Where the Owner's practice is established best practice, the page stays short and says so.
- The knowledge base has a `covers` domain for `experiences/` (its `VAULT.md` and linter).

## Summary of Changes

- The Vault replaces the long Interview as the main source of the Knowledge; a short Interview filled the gaps.
- 15 Covers in the Vault's `experiences/`, approved by the Owner.
- Spec `docs_src/specs/units.md#unit-6-interview` rewritten to the decisions: scope, page list, sync delivery, what counts as a gap, the Covers; answer policy left to Unit 7 (portfolio-h69y).
