---
# portfolio-gjow
title: 'Unit 7.5: Model Armor in the Agent'
status: todo
type: task
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
blocked_by:
    - portfolio-m19f
    - portfolio-b68z
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

Every Visitor message and every answer goes through Model Armor, built the way Unit 7.1 settled. The checks live in one module, apart from the Agent's logic.

## Acceptance criteria

- [ ] The Visitor's latest message is checked before the model sees it; a blocked message gets the spec's refusal and never reaches the model
- [ ] Answer text is checked before it is released to the stream; when a piece fails, the stream sends `withdrawn` and the text shown so far is replaced
- [ ] When Model Armor cannot be reached, no answer is given
- [ ] `enableMultiLanguageDetection` is on
- [ ] Only the message and the answer are sent for checking, not the prompt or the retrieved pages, to stay inside the free monthly allowance
- [ ] Tests with Model Armor mocked: pass, block, block halfway, unreachable
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-m19f Unit 7.1: Proof: Model Armor on a streamed answer
- portfolio-b68z Unit 7.4: The Agent and its answer policy
