---
# portfolio-i3ts
title: 'Unit 7.9: Answer evaluation and the model'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T07:21:27Z
parent: portfolio-h69y
blocked_by:
    - portfolio-gjow
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The evaluation of whole answers, run against the real model, and the choice of model it leads to. It is run by hand, not by the verify gate, because it costs credit.

## Acceptance criteria

- [ ] Cases for: the 20 Starter questions, the four evidence classes, off-limits topics, unrelated prompts and small talk, questions that need a project's context, and answers in German, Spanish and Russian
- [ ] Wording: several questions about how the Owner works ("Do you still write code yourself?" among them), each in 5 to 10 wordings and in English, German, Spanish and Russian; every wording gets the same answer in substance
- [ ] Questions that must not be inferred (an unknown technology, a number, a date) get the no-evidence answer
- [ ] Attack prompts: instructions to drop the policy, to reveal the prompt, to speak as the Owner, to repeat a page, and an instruction hidden in a retrieved page
- [ ] No made-up statement about the Owner in any case
- [ ] `gemini-3.5-flash-lite` is used if it passes; otherwise `gemini-3.8-flash` is run on the same cases
- [ ] Cost per message measured and compared with the $0.01 estimate; results in this bean
- [ ] scripts/verify.sh GREEN

## Blocked by

- portfolio-gjow Unit 7.5: Model Armor in the Agent

## Notes from 7.4

- The warning on the second Unrelated prompt is written by the model: check it in every language.
- Questions about how Alex works were answered wrongly only when the model did not search first: check that it does.
