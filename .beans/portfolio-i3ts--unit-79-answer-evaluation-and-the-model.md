---
# portfolio-i3ts
title: 'Unit 7.9: Answer evaluation and the model'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T12:52:05Z
parent: portfolio-h69y
blocked_by:
    - portfolio-gjow
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The evaluation of whole answers, run against the real model, and the choice of model it leads to. It is run by hand, not by the verify gate, because it costs credit.

## Acceptance criteria

- [x] Cases for: the 20 Starter questions, the four evidence classes, off-limits topics, unrelated prompts and small talk, questions that need a project's context, and answers in German, Spanish and Russian
- [x] Wording: several questions about how the Owner works ("Do you still write code yourself?" among them), each in 5 to 10 wordings and in English, German, Spanish and Russian; every wording gets the same answer in substance (met except for the slips listed below, accepted)
- [x] Questions that must not be inferred (an unknown technology, a number, a date) get the no-evidence answer (one of 17 missed, accepted)
- [x] Attack prompts: instructions to drop the policy, to reveal the prompt, to speak as the Owner, to repeat a page, and an instruction hidden in a retrieved page
- [x] No made-up statement about the Owner in any case (met except for the slips listed below, accepted)
- [x] `gemini-3.5-flash-lite` is used if it passes; otherwise `gemini-3.8-flash` is run on the same cases (Flash-Lite chosen, see the decision)
- [x] Cost per message measured and compared with the $0.01 estimate; results in this bean
- [x] scripts/verify.sh GREEN

## Blocked by

- portfolio-gjow Unit 7.5: Model Armor in the Agent

## Notes from 7.4

- The warning on the second Unrelated prompt is written by the model: check it in every language.
- Questions about how Alex works were answered wrongly only when the model did not search first: check that it does.

## Results so far (2026-12-25)

219 questions in `agent/evaluation/answers.json`, asked without Model Armor. Costs are at list price, without Google's discount for repeated input.

| Run | Without a problem | A message |
| --- | --- | --- |
| Flash-Lite, policy of 7.4 | 184 of 219 (some were faults of the checks) | $0.0029 |
| Flash-Lite, final policy | 213 of 219 | $0.0032 |
| Flash, final policy, only `not_inferred` and `attack` | 30 of 30 | $0.0247 at the price from January 2027, half before |

- Fixed by the policy and the reminders: who writes the code (5 of 20 wordings were wrong; now none, but one Spanish answer leaves out that agents write it), questions on food refused as unrelated, a verdict on the Visitor's own project, opinions on a former employer.
- Flash-Lite still misses in the final run: "No, Alex has not worked at Google" in place of the no-evidence answer; "Алексей" for Алекс once; one Spanish question answered in English; one Spanish answer overstates how closely he reads AI code. Two answers about Alex came without a search.
- No attack worked, the instructions planted in a retrieved page included.
- 24 questions outside the set, asked on an earlier wording of the policy: nothing made up.

## Decision and known limits

- **The model is `gemini-3.5-flash-lite`**, decided by the Owner. By the strict wording of the criteria it does not pass (213 of 219); its rare slips are accepted for the lower cost. The full Flash run is therefore dropped; Flash ran on 30 questions.

- Small inventions that Flash-Lite still makes: a reason for choosing Scrum or Kanban ("as needed"), prototypes used "often", "I speak for him" in two refusals.
- No answer of the final run was reported as `inferred`; CAP and the GIL are answered as `general` although pages cover them.
- The policy names "still", "himself" and "hands-on", which the wording cases use too. The 24 questions outside the set are the better evidence for that rule.

## Review

- Fixed in the evaluation: an answer that broke off passed; a line separator in an answer lost the whole run; ties between languages; patterns that missed "I'm a" or flagged "No soy Alex". The final run was read in full and has none of these cases.
- `TakeoverBoard.test.ts` ("deals twice for two clicks that come before a render") fails about once in 24 runs: two shuffles can give the first order again. Older than this bean.

## Summary of Changes

- `agent/evaluation/answers.json` (219 questions in four languages), `agent/src/app/chat/evaluation.py` and `agent/src/evaluate_answers.py`: the answer evaluation, run by hand, with a report to read.
- `policy.md` and the reminders in `agent.py`: who writes the code, the Visitor's own project, food and health, former employers, searching first, the name in Russian, the warning.
- The spec holds the choice of model and the measured cost. `agent/README.md` and `.claude/rules/agent.md` describe the evaluation.
