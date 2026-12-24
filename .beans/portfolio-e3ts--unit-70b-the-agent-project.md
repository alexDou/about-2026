---
# portfolio-e3ts
title: 'Unit 7.0b: The `agent/` project'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

A new top-level `agent/` folder: a Python project (uv) with Google ADK, one Agent that answers a fixed greeting, its tests, and a lane in the verify gate. The project rules learn about it.

## Acceptance criteria

- [ ] `agent/` with uv, ruff and pytest, the same settings as `backend/` where they apply; `google-adk` pinned, with a version that ships `ModelArmorPlugin` (2.8.0 or later)
- [ ] The Agent starts locally and answers over HTTP; tests run with the model mocked and need no key
- [ ] `scripts/verify.sh` has an agent lane: ruff check, ruff format, pytest; the Opengrep lane covers `agent/`
- [ ] AGENTS.md, `.claude/rules/structure.md` and a new `.claude/rules/agent.md` (with `paths`) describe the folder; `agent/README.md` lists commands and secret names
- [ ] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)
