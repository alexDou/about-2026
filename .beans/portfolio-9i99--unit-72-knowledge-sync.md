---
# portfolio-9i99
title: 'Unit 7.2: Knowledge sync'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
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

- [ ] Takes exactly the pages of the Unit 6 list; `hermes-environment`, raw sources and Vault meta never enter
- [ ] Reads both page formats: YAML front matter and the bold `**Source:**` / `**Date:**` lines
- [ ] Derives per page: title, tags, source, updated date, language, content hash, related pages from `[[links]]`; the file carries format version, Vault commit, embedding model, dimensions and build date
- [ ] One chunk per page; a page over 4 KB is split at its headings; the whole page is always stored
- [ ] FTS5 index and `sqlite-vec` index (`gemini-embedding-2`, 768 dimensions)
- [ ] Unchanged pages keep their vectors by content hash; another embedding model, dimension or chunking rebuilds everything
- [ ] New and changed pages pass Model Armor's prompt check; a page that fails stops the sync and is named
- [ ] Publish is atomic: write a versioned file, validate it, then move the pointer; the last three files are kept; a failed run leaves the live file untouched
- [ ] The core (site facts, all Covers) is built from the same run, without achievements or commercial results
- [ ] Tests use a small fixture Vault and mocked embeddings
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts
- portfolio-62g4 Unit 7.0a: Google project for development
