---
# portfolio-tjdq
title: 'Unit 7.0: Chat contracts'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T13:03:38Z
parent: portfolio-h69y
blocked_by:
    - portfolio-e3ts
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The three contracts of the unit, locked by tests before any feature: browser and Worker (`/api/chat`), Worker and Agent, and the Knowledge file the sync writes and the Agent reads. Shapes are in the spec's "Contract" and "Knowledge" decisions.

## Acceptance criteria

- [x] Pydantic models in `backend/src/app/chat/` and matching types and schema in `frontend/src/services/api/`: request, stream events, error bodies, limits
- [x] The Worker's request to the Agent and the Agent's stream events, modelled on both sides, field for field
- [x] The Knowledge file's tables, format version and metadata, with a validator the sync and the Agent both use
- [x] The signed state: its fields, signature and expiry, with one test vector checked in `backend/` and `agent/`
- [x] Contract tests on every side
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-e3ts Unit 7.0b: The `agent/` project

## Decisions

- **Worker to Agent request**: `{ message, state? }`. The Worker handles ALTCHA itself and never sends `altcha` or the IP address on. The Agent streams the same four events the browser gets (`delta`, `withdrawn`, `done`, `error`), so the Worker can pass them through.
- **Signed state**: a format version, the random Conversation id, the expiry, the message count, the Unrelated prompt count and the earlier turns. The Agent signs a new state after each answer. The Worker checks signature and expiry before it calls the Agent, and the Agent checks them again; both hold the same HMAC secret. The Visitor can read the state but not change it.

## Notes for later units

- 7.4 (portfolio-b68z): cap an answer at `ANSWER_MAX_LENGTH` and strip control characters from it before it goes into the state; sign with `STATE_LIFETIME`; answer `/chat` with the events instead of the placeholder JSON.
- 7.6 (portfolio-xzno): a `state` that breaks its own field rules must answer 400, not 422; `ALTCHA_MAX_LENGTH` and the challenge models move out of `contact/` with the human check.
- 7.2 (portfolio-9i99): a chunk is a verbatim part of its page; raise `CHUNKING_VERSION` when the cutting changes.

## Summary of Changes

- Browser and Worker: `backend/src/app/chat/models.py` and `frontend/src/services/api/chat-schema.ts` hold the request, the four stream events, the 429 body, the status codes and the limits.
- Worker and Agent: `AgentRequest` and the same events in `backend/` and `agent/`, with the same encoded frames tested on both sides.
- Signed state: `state.py` in `agent/` (signs and reads) and `backend/` (reads), checked against one vector made with `openssl`. New secret `CHAT_STATE_HMAC_KEY`.
- Knowledge file: `agent/src/app/knowledge/` with the tables, format, chunking and embedding versions, and `validate_knowledge`. `sqlite-vec` pinned to 0.1.9.
- Limits set here: an answer holds at most 2,000 characters, a state 400,000.
- The trimming rules of the Contact fields moved to `backend/src/app/text.py`.
