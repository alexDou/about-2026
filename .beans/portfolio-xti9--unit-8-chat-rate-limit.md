---
# portfolio-xti9
title: 'Unit 8: Chat rate limit'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-a028
blocked_by:
    - portfolio-vd9x
    - portfolio-xzno
    - portfolio-8ol7
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

Floods of `/api/chat` are refused with the Durable Object limiter of portfolio-vd9x: 30 messages an hour per IP address and 100 a day for the whole site. Both answer `429` and say which limit was hit.

## Acceptance criteria

- [ ] The 31st message within an hour from one IP address gets `429` with `limit: "visitor"`; the 101st of a day gets `429` with `limit: "site"`
- [ ] A refused message never reaches the Agent; the limit is checked before the human check
- [ ] The IP address is hashed as in portfolio-vd9x and only timestamps are kept
- [ ] The chat shows the text for each limit
- [ ] Tests as in portfolio-vd9x
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-vd9x 
- portfolio-xzno Unit 7.6: `/api/chat` in the Worker
- portfolio-8ol7 Unit 7.8: A streamed Conversation
