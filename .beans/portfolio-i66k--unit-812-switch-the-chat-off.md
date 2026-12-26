---
# portfolio-i66k
title: 'Unit 8.12: Switch the chat off'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:02Z
updated_at: 2026-12-26T13:29:29Z
parent: portfolio-a028
blocked_by:
    - portfolio-vu20
    - portfolio-xti9
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

A setting on the Worker that switches the chat off in one step.

## Acceptance criteria

- [ ] Off: `/api/chat` answers `503`, the chat shows its "unavailable" text and points to Contact, and the Agent is not called, the wake-up included
- [ ] Contact and the rest of the site are not affected
- [ ] One command each for off and on, in `backend-ts/README.md`; the next deploy keeps the setting
- [ ] scripts/verify.sh GREEN
