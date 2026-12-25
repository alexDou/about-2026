---
# portfolio-gjow
title: 'Unit 7.5: Model Armor in the Agent'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T07:54:38Z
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

- [x] The Visitor's latest message is checked before the model sees it; a blocked message gets the spec's refusal and never reaches the model
- [x] Answer text is checked before it is released to the stream; when a piece fails, the stream sends `withdrawn` and the text shown so far is replaced
- [x] When Model Armor cannot be reached, no answer is given
- [x] `enableMultiLanguageDetection` is on
- [x] Only the message and the answer are sent for checking, not the prompt or the retrieved pages, to stay inside the free monthly allowance
- [x] The tokens Model Armor uses per message measured, long answers and Russian included, and noted in portfolio-xti9 for its monthly limit
- [x] Tests with Model Armor mocked: pass, block, block halfway, unreachable
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-m19f Unit 7.1: Proof: Model Armor on a streamed answer
- portfolio-b68z Unit 7.4: The Agent and its answer policy

## Settled in Unit 7.1

A check beside the model stream, in our own code around the ADK run, not `ModelArmorPlugin` and not `StreamSanitizeModelResponse`. The rules are under "Choice" in portfolio-m19f, the numbers under "Results". It needs `google-cloud-modelarmor` as a new dependency of `agent/`.

When Model Armor fails after part of the answer was shown, the stream sends `error`: the shown text passed its check.

## Decisions

- **One module for the checks**: `agent/src/app/chat/checks.py`. The client moved from the sync to `agent/src/app/model_armor.py`, which both use.
- **A sentence is released when the next words arrive**, after a check of everything written so far.
- **Failures**: `503` when the message cannot be checked, `error` when the answer cannot. A check waits 10 s, its retries included.
- **A withdrawn message counts** towards the 20, and as an Unrelated prompt when the model had called it one.
- **One client for both templates**: each client connects and signs in on its first call. The first check of an answer took 2.3 to 6.5 s with its own client and 0.3 to 0.5 s with a shared one (4 runs each).
- `enableMultiLanguageDetection` is sent with every request, whatever the template says.

## Results (2026-12-25)

With the real services: six questions in English and Russian answered; an attack prompt in English and in Russian and a message with a card number withdrawn before the model saw them. Once connected, a check takes about 0.4 s; a question with one search takes 4.5 to 6.5 s to answer in full, mostly the model. The token use is in portfolio-xti9.

## Summary of Changes

- `checks.py`: the check of the message and the check beside the stream. `answer.py` runs both; `main.py` needs the two template names and answers `503` without them.
- `model_armor.py`: the client, with the prompt check and the response check.
- The spec holds the measured token use. `agent/README.md` and `.claude/rules/agent.md` updated.
