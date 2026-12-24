---
# portfolio-e3ts
title: 'Unit 7.0b: The `agent/` project'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:49:51Z
parent: portfolio-h69y
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

A new top-level `agent/` folder: a Python project (uv) with Google ADK, one Agent that answers a fixed greeting, its tests, and a lane in the verify gate. The project rules learn about it.

## Acceptance criteria

- [x] `agent/` with uv, ruff and pytest, the same settings as `backend/` where they apply; `google-adk` pinned, with a version that ships `ModelArmorPlugin` (2.8.0 or later)
- [x] The Agent starts locally and answers over HTTP; tests run with the model mocked and need no key
- [x] `scripts/verify.sh` has an agent lane: ruff check, ruff format, pytest; the Opengrep lane covers `agent/`
- [x] AGENTS.md, `.claude/rules/structure.md` and a new `.claude/rules/agent.md` (with `paths`) describe the folder; `agent/README.md` lists commands and secret names
- [x] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)

## Decisions

- **No FastAPI in the Agent's code**, as in the Worker. The HTTP route is Starlette with Pydantic checking the body. FastAPI is installed only because `google-adk` requires it.
- `google-adk` is pinned to 2.17.1. Its `ModelArmorPlugin` also needs `google-cloud-modelarmor`, which 7.1 adds.
- `POST /chat` with `{ message }` and `{ text }` is a placeholder until portfolio-tjdq sets the contract.

## Summary of Changes

- `agent/`: a uv project with one ADK Agent whose instruction is to answer with the approved greeting, and one Starlette route. A malformed body answers 422, an empty answer from the model 503, both with a static text.
- 7 tests through HTTP with the model mocked; no key needed. An answer from the real model is not tested yet: the key comes with portfolio-62g4.
- `scripts/verify.sh` has an agent lane; the format hook formats `agent/`; `.opengrep/rules/agent.yml` guards against exception text in responses.
- AGENTS.md, CLAUDE.md, README.md, the structure, testing and opengrep rules and the verify skill know the folder; new `.claude/rules/agent.md` and `agent/README.md`.
