---
# portfolio-xmrt
title: 'Unit 7.N: Chat E2E and Definition of Done'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-8ol7
    - portfolio-xzno
    - portfolio-i3ts
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The whole flow on a development machine: the frontend build, the Worker and the Agent, plus Cucumber scenarios with `/api/chat` stubbed along the contract, as Unit 4 did.

## Acceptance criteria

- [ ] Scenarios: a Starter question answered, a typed follow-up, a withdrawn answer, a closed Conversation, the link to Contact and back, the chat unavailable, offline
- [ ] One run by hand through browser, Worker, Agent, Model Armor and Gemini, noted in this bean
- [ ] Docs match what was built
- [ ] The Definition of Done in the spec holds
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-8ol7 Unit 7.8: A streamed Conversation
- portfolio-xzno Unit 7.6: `/api/chat` in the Worker
- portfolio-i3ts Unit 7.9: Answer evaluation and the model
