---
# portfolio-9i99
title: 'Unit 7.2: Knowledge sync'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T16:12:55Z
parent: portfolio-h69y
blocked_by:
    - portfolio-tjdq
    - portfolio-62g4
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

A command in `agent/` that builds the Knowledge file from a Vault checkout and the site's Panel content, validates it and publishes it. Publishing sits behind a small store interface: a local folder now, the bucket in Unit 8.

## Acceptance criteria

- [x] Takes exactly the pages of the Unit 6 list; `hermes-environment`, raw sources and Vault meta never enter
- [x] Reads both page formats: YAML front matter and the bold `**Source:**` / `**Date:**` lines
- [x] Derives per page: title, tags, source, updated date, language, content hash, related pages from `[[links]]`; the file carries format version, Vault commit, embedding model, dimensions and build date
- [x] One chunk per page; a page over 4 KB is split at its headings; the whole page is always stored
- [x] FTS5 index and `sqlite-vec` index (`gemini-embedding-2`, 768 dimensions)
- [x] Unchanged pages keep their vectors by content hash; another embedding model, dimension or chunking rebuilds everything
- [x] New and changed pages pass Model Armor's prompt check; a page that fails stops the sync and is named
- [x] Publish is atomic: write a versioned file, validate it, then move the pointer; the last three files are kept; a failed run leaves the live file untouched
- [x] The core (site facts, all Covers) is built from the same run, without achievements or commercial results
- [x] Tests use a small fixture Vault and mocked embeddings
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts
- portfolio-62g4 Unit 7.0a: Google project for development

## Decisions

- **Pages**: 101 from the Vault (ids are their paths without `.md`) and 130 from the Panel content: one per Role, Skill and Takeover, and one each for the profile, credo, Hobbies, Certificates and contact.
- **Core**: the profile (name, headline, bio, availability, languages, education, one line per Role) and all 15 Covers. The answer policy joins it in 7.4 (portfolio-b68z).
- **Achievements and commercial results** are left out of the whole file, not only the core: Role highlights labelled as results, outcomes or achievements, and Certificate rankings. The filter goes by that label; a highlight with a money amount, a percentage or millions but no label stops the sync. Benefits of Takeovers stay.
- **Pointer**: `current.json` lists the kept versions with their hashes, the live one first, so 7.3 (portfolio-j65s) reads `versions()` and `fetch()` in order.
- **Nothing changed, nothing published**: otherwise three such runs would push every older version out.
- **Checked text**: title, source, tags and text. A changed source is checked again although the vectors stay.
- **Front matter** needs a YAML 1.2 parser (`ruamel.yaml`): PyYAML refuses 12 pages with a `?` in a list of addresses.
- `gemini-embedding-2` merges several texts into one vector, so each chunk is its own call. A document is sent as `title: … | text: …`; a query needs `task: search result | query: …` or the question answering form (7.3).

## Real run (2026-12-24)

231 pages in 246 chunks, the longest 3,997 bytes; 12 pages are split. Model Armor refused none. A full build takes about 53 s, a run without changes about 1 s and no call to Google.

## Summary of Changes

- `agent/src/app/knowledge/sync/`: reads the Vault and the Panel content, cuts pages, checks them with Model Armor, embeds the changed ones, writes the file and publishes it. `agent/src/sync_knowledge.py` starts it.
- `agent/src/app/knowledge/store.py`: the store interface and the local folder. `embeddings.py`: the Gemini client.
- New dependencies: `google-cloud-modelarmor`, `google-genai`, `httpx` and `ruamel.yaml`, the second and third already installed.
- `agent/README.md`, `.claude/rules/agent.md` and the spec describe the sync.
