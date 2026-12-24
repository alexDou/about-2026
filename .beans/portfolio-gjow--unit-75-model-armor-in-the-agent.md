---
# portfolio-gjow
title: 'Unit 7.5: Model Armor in the Agent'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T15:01:30Z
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
- [ ] The tokens Model Armor uses per message measured, long answers and Russian included, and noted in portfolio-xti9 for its monthly limit
- [ ] Tests with Model Armor mocked: pass, block, block halfway, unreachable
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-m19f Unit 7.1: Proof: Model Armor on a streamed answer
- portfolio-b68z Unit 7.4: The Agent and its answer policy

## Settled in Unit 7.1

A check beside the model stream, in our own code around the ADK run, not `ModelArmorPlugin` and not `StreamSanitizeModelResponse`. The rules are under "Choice" in portfolio-m19f, the numbers under "Results". It needs `google-cloud-modelarmor` as a new dependency of `agent/`.

When Model Armor fails after part of the answer was shown, the stream sends `error`: the shown text passed its check.
