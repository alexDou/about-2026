---
# portfolio-xzno
title: 'Unit 7.6: `/api/chat` in the Worker'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-tjdq
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Worker's side: the human check for the first message, the check of the signed state for the following ones, and the Agent's stream passed on to the browser. The Agent is called through one client module that signs in as a service account.

## Acceptance criteria

- [ ] `GET /api/chat/challenge` and `POST /api/chat` as in the contract; the human check moves out of `contact/` to a shared module, now that it has a second user
- [ ] A first message needs a solved challenge; a following one needs a valid state
- [ ] Field rules checked again on the backend
- [ ] `ApiResponse` can carry a stream; `entry.py` passes it on without collecting it first
- [ ] The Agent client gets a Google ID token for a service account and reuses it until shortly before it expires; the key is a Worker secret; locally the token step can be turned off
- [ ] The client's IP address is never sent to the Agent
- [ ] The Agent's failures become `503`, or an `error` event once the stream has started; `429` stays in the contract and is built in Unit 8
- [ ] Opening the Panel wakes the Agent through the challenge request, without waiting for it
- [ ] Tests with the Agent client mocked
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts
