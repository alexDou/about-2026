---
# portfolio-tjdq
title: 'Unit 7.0: Chat contracts'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:40:54Z
parent: portfolio-h69y
blocked_by:
    - portfolio-e3ts
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The three contracts of the unit, locked by tests before any feature: browser and Worker (`/api/chat`), Worker and Agent, and the Knowledge file the sync writes and the Agent reads. Shapes are in the spec's "Contract" and "Knowledge" decisions.

## Acceptance criteria

- [ ] Pydantic models in `backend/src/app/chat/` and matching types and schema in `frontend/src/services/api/`: request, stream events, error bodies, limits
- [ ] The Worker's request to the Agent and the Agent's stream events, modelled on both sides, field for field
- [ ] The Knowledge file's tables, format version and metadata, with a validator the sync and the Agent both use
- [ ] The signed state: its fields, signature and expiry, with one test vector checked in `backend/` and `agent/`
- [ ] Contract tests on every side
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-e3ts Unit 7.0b: The `agent/` project

## Decisions

- **Worker to Agent request**: `{ message, state? }`. The Worker handles ALTCHA itself and never sends `altcha` or the IP address on. The Agent streams the same four events the browser gets (`delta`, `withdrawn`, `done`, `error`), so the Worker can pass them through.
- **Signed state**: a format version, the random Conversation id, the expiry, the message count, the Unrelated prompt count and the earlier turns. The Agent signs a new state after each answer. The Worker checks signature and expiry before it calls the Agent, and the Agent checks them again; both hold the same HMAC secret. The Visitor can read the state but not change it.
