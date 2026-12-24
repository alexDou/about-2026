---
# portfolio-j65s
title: 'Unit 7.3: Search and its evaluation'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-9i99
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Agent's two read-only tools over the Knowledge file, `search_knowledge` and `read_page`, and the test set that says how well they find the right page.

## Acceptance criteria

- [ ] `search_knowledge(query)` runs FTS5 and vector search, merges them with Reciprocal Rank Fusion, removes duplicate pages, and returns the best pages with their related titles; the same query and file always give the same order
- [ ] Each result carries its vector distance and whether keywords matched; when both are weak the tool answers "nothing relevant found"
- [ ] `read_page(id)` returns a whole page; both tools open the file read-only
- [ ] At startup the file is loaded from the store and checked (hash, format version, embedding model); on failure the previous one is tried, and with none the Agent reports itself unavailable
- [ ] An evaluation set of 30 to 50 questions with the pages they should find: exact names, meaning, German, Spanish and Russian, ambiguous ones, and ones with no answer
- [ ] The evaluation compares keywords only, vectors only and merged, and sets the cut-off for "nothing relevant"; results in this bean
- [ ] Starting bar: the expected page is among the first five for 90% of the questions, and every no-answer question finds nothing
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-9i99 Unit 7.2: Knowledge sync
