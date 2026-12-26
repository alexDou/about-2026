---
# portfolio-vd9x
title: 'Unit 8.2: Rate limit'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-19T13:42:26Z
updated_at: 2026-12-26T13:29:29Z
parent: portfolio-a028
blocked_by:
    - portfolio-zmw2
    - portfolio-kpue
    - portfolio-vu20
---

## Parent

portfolio-a028 Unit 8: Deploy. Moved here from Unit 4 (portfolio-yxux, where it was 4.7) on 2026-11-21: the limiter is built and checked together with the Cloudflare deploy. Design: the "Rate limit" decision in the Unit 4 section of docs_src/specs/units.md (spec bean portfolio-tn1x). Vocabulary: CONTEXT.md. ADRs 0005 and 0006.

## What to build

Floods are refused. POST /api/contact allows 5 requests per 15 minutes per IP and 100 a day site-wide; past either, it answers 429 and the form shows "Too many requests from your connection. Please try again in a few minutes." The client IP is CF-Connecting-IP. Durable Objects keep exact counts (ADR 0006): one per hashed client IP and one site-wide. Each request first deletes timestamps older than its window with one SQL statement, then counts. No alarms; the clock is injected.

## Acceptance criteria

- [ ] Per IP: the 6th request within 15 minutes gets 429, and it passes again once the window moves on
- [ ] Site-wide: the 101st request of a day gets 429
- [ ] Client IP from CF-Connecting-IP, hashed before it keys a Durable Object
- [ ] Durable Objects hold only timestamps inside their window; no raw IP is stored
- [ ] The form shows the 429 message
- [ ] Limiter tests with an injected clock; endpoint tests with the Durable Object stub mocked; component test for the message; E2E scenario with a stubbed 429
- [ ] The Durable Object is tested with its real SQL storage in the Workers runtime (`@cloudflare/vitest-plugin`)
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-zmw2 Unit 4.3: Send a Contact request


## Review follow-ups (2026-11-22)

- [ ] The one-time nonce for ALTCHA payloads (portfolio-kpue) is built before this limiter: reuse its Durable Object setup

## Contract to carry over

`backend-ts/` does not hold the 429 yet. Add the status to `CHAT_STATUS` and `CONTACT_STATUS` and the chat answer `limit: visitor | site`, as `backend/src/app/` and the frontend have them, with their contract tests.
