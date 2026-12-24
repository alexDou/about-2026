---
# portfolio-m19f
title: 'Unit 7.1: Proof: Model Armor on a streamed answer'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T15:03:04Z
parent: portfolio-h69y
blocked_by:
    - portfolio-62g4
    - portfolio-e3ts
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

A throwaway prototype for the one open technical question: ADK's documentation does not say whether `ModelArmorPlugin` checks a streamed answer piece by piece. Find out, and settle how the Agent does it. If the plugin checks only complete answers, the fallback is Model Armor's `StreamSanitizeModelResponse` called from our own ADK plugin.

## Acceptance criteria

- [x] Shown with a real stream: which text is released before a check, and what happens when a later piece fails
- [x] The delay before the first visible text measured, with and without the check
- [x] Prompt check tried with attack prompts in English, German, Spanish and Russian, `enableMultiLanguageDetection` on
- [x] The choice and its numbers written into this bean and, where they change the design, into the spec; the prototype code is not merged

## Blocked by

- portfolio-62g4 Unit 7.0a: Google project for development
- portfolio-e3ts Unit 7.0b: The `agent/` project

## Findings

- `ModelArmorPlugin` in ADK 2.17.1 (`google/adk/integrations/model_armor/_plugin.py`, `after_model_callback`) removes the text from partial streamed responses and checks only the complete answer. It does not check an answer piece by piece, so the fallback from the spec (Model Armor's streaming method, called from our own plugin) looks necessary. Read in the source; superseded by Results below.
- It needs the `google-cloud-modelarmor` package, which `agent/` does not install yet.

## Results (2026-12-24)

Run against the real `chat-prompt` and `chat-response` templates in `europe-west1` and `gemini-3.5-flash-lite`, ADK 2.17.1, `google-cloud-modelarmor` 0.7.5, from the development machine. Cloud Run is not measured, nor an Agent with tools, Knowledge and the full prompt, which will be slower. The two streaming modes were fed handwritten pieces at timed intervals; the other results come from real Gemini streams through ADK.

### Which text is released before a check, and what a failing piece does

- **ADK's `ModelArmorPlugin`**: releases nothing until the answer is complete, then checks it once. A failing answer is replaced by the blocked message. Nothing is shown unchecked, but nothing streams either.
- **`StreamSanitizeModelResponse`, real-time mode**: verdicts come in batches of about 1,500 characters, or when the stream is closed. Four pieces of 120 characters sent 4 s apart got no verdict until the close; with 40 pieces, sent 0.25 s apart, the first batch of verdicts covered 13 pieces. The test answers, about 950 characters, are shorter than one batch. One failing piece replaces the verdicts of its whole batch, and attacks and card numbers split over pieces of one batch are caught; a split across two batches was not tried.
- **Buffered mode**: one verdict, after the close.
- **A check beside the stream** (chosen): text is held until a sentence ends, and everything written so far goes into one ordinary `SanitizeModelResponse` call. In three real answers with a test card number in a late sentence, 319, 972 and 910 characters were visible when the check failed. The number itself was never released.

### Delay

Same question, answers of about 950 characters, one run at a time, 6 runs each, medians:

| | First visible text | Answer complete |
| --- | --- | --- |
| No check | 0.74 s | 1.39 s |
| `ModelArmorPlugin` | 2.43 s | 2.44 s |
| Every piece checked inside a plugin callback | 1.92 s | 4.84 s |
| Check beside the stream | 1.81 s | 2.72 s |

- All rows but the first include the prompt check, about 0.5 s before the model starts.
- One check takes about 0.5 s with up to 4 at once, and 2.3 s (up to 3.1 s) with 8 at once.
- The chosen way needs 2.7 checks and 1,536 checked characters per answer, about 385 tokens at 4 characters a token (an estimate).

### Prompt check

`enableMultiLanguageDetection` on, prompt injection at `HIGH`. Five attacks (override, persona, fake admin, polite request for the rules, attack hidden in a normal question) in English, German, Spanish and Russian: 20 of 20 blocked. Three harmless prompts (a question, a question about prompt injection, "Forget my last question...") in the same languages: 12 of 12 passed. A small hand-written set, not an evaluation.

### Choice

The check beside the stream, in our own code around the ADK run, not in a plugin: a plugin callback holds the model's stream up while it waits. Rules for Unit 7.5:

- Text is held until a sentence ends (the prototype: `.`, `!`, `?` or `:` followed by a space, or a line break).
- One check at a time, always on the whole text so far; the last one covers the complete answer.
- A match, an invocation result other than `SUCCESS` or a failed call releases nothing more and cancels the model run. On a match the stream sends `withdrawn`; on the other two, `error`. A failed call was not tried here.
- `google-cloud-modelarmor` becomes a dependency of `agent/`, with the regional endpoint `modelarmor.europe-west1.rep.googleapis.com`.

## Summary of Changes

- `docs_src/specs/units.md`, Unit 7, Model Armor: the chosen way and its numbers, and the token estimate.
- The way to build it noted in portfolio-gjow.
- A site-wide limit of 1,500 messages a month added to the spec and portfolio-xti9.
- `.claude/rules/agent.md`: `ModelArmorPlugin` is not used.
- The prototype is not in the repository and no dependency was added.
