---
# portfolio-qzx3
title: 'Unit 8.11: Contact: second mailbox and alert'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:02Z
updated_at: 2026-12-26T08:44:05Z
parent: portfolio-a028
blocked_by:
    - portfolio-l018
    - portfolio-kah4
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

A Contact request that cannot be sent to the first mailbox goes to the second. If that fails too, the Visitor sees the error as today and the Owner is alerted.

## Acceptance criteria

- [ ] The second mailbox is tried only when the first send fails; the Visitor gets `204` when either worked
- [ ] Both failed: `502` as today, and one entry in Google's log that raises an alert, without any of the Visitor's details
- [ ] A failure to write that entry does not change the answer to the Visitor
- [ ] Nothing is stored
- [ ] The second address is a secret; `backend-ts/README.md` lists its name
- [ ] scripts/verify.sh GREEN
