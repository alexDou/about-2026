---
# portfolio-zyy1
title: 'Unit 8.N: Live checks and Definition of Done'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:02Z
updated_at: 2026-12-26T07:07:02Z
parent: portfolio-a028
blocked_by:
    - portfolio-8s3a
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The proof on the live site.

## Acceptance criteria

- [ ] Every Panel opens on `doox.sbs`, on desktop and phone
- [ ] A Contact request arrives by email, not as spam
- [ ] A chat question gets a streamed answer; the first answer after an idle period takes at most 10 seconds
- [ ] CPU time per request on the live Worker stays under 10 ms
- [ ] The limits answer `429` on the live site; whether requests blocked by the WAF count toward the Worker's daily quota is noted
- [ ] The Agent refuses a caller that is not the Worker, and does not receive the Visitor's IP address
- [ ] No message text in Cloud Run's request logs or in traces
- [ ] The off switch works
- [ ] The Definition of Done in the spec holds
