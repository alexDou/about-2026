---
# portfolio-xzno
title: 'Unit 7.6: `/api/chat` in the Worker'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T08:19:54Z
parent: portfolio-h69y
blocked_by:
    - portfolio-tjdq
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Worker's side: the human check for the first message, the check of the signed state for the following ones, and the Agent's stream passed on to the browser. The Agent is called through one client module that signs in as a service account.

## Acceptance criteria

- [x] `GET /api/chat/challenge` and `POST /api/chat` as in the contract; the human check moves out of `contact/` to a shared module, now that it has a second user
- [x] A first message needs a solved challenge; a following one needs a valid state
- [x] Field rules checked again on the backend
- [x] `ApiResponse` can carry a stream; `entry.py` passes it on without collecting it first
- [x] The Agent client gets a Google ID token for a service account and reuses it until shortly before it expires; the key is a Worker secret; locally the token step can be turned off
- [x] The client's IP address is never sent to the Agent
- [x] The Agent's failures become `503`, or an `error` event once the stream has started; `429` stays in the contract and is built in Unit 8
- [x] Opening the Panel wakes the Agent through the challenge request, without waiting for it
- [x] Tests with the Agent client mocked
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-tjdq Unit 7.0: Chat contracts

## Notes

- Order of the checks: `state` when there is one, else `altcha`; then the message. A state that is changed, expired, closed or full answers 400, also beside a solved challenge.
- Seams tested: the route table with the Agent client mocked, and the client with HTTP mocked. `entry.py` was run in the Workers runtime against a mock of Google and the Agent: signature checked with openssl, one token for many requests, pieces passed on as they came, `error` event, 503, and the Agent stopped when the Visitor left.
- **Found, not fixed here**: Pyodide has no `hashlib.pbkdf2_hmac`, so in the real Worker every solved challenge answers 500, in Chat and in Contact (since portfolio-m1de). With a stand-in for it the first message works.

## Summary of Changes

- `GET /api/chat/challenge` and `POST /api/chat` (`app/chat/handlers.py`); `relay.py` passes on whole events and ends a broken answer with `error`.
- `agent.py`, the only code that calls the Agent, and `id_token.py`, the sign-in as a service account. New setting `AGENT_URL`, new secret `AGENT_SERVICE_ACCOUNT_KEY` (left out in development).
- `human_check.py` with its models moved from `contact/` to `app/`. `ApiResponse` can carry a stream. A missing secret now fails only the routes that need it.
