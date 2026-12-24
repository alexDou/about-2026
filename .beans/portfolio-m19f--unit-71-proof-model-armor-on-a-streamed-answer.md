---
# portfolio-m19f
title: 'Unit 7.1: Proof: Model Armor on a streamed answer'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:56:28Z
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

- [ ] Shown with a real stream: which text is released before a check, and what happens when a later piece fails
- [ ] The delay before the first visible text measured, with and without the check
- [ ] Prompt check tried with attack prompts in English, German, Spanish and Russian, `enableMultiLanguageDetection` on
- [ ] The choice and its numbers written into this bean and, where they change the design, into the spec; the prototype code is not merged

## Blocked by

- portfolio-62g4 Unit 7.0a: Google project for development
- portfolio-e3ts Unit 7.0b: The `agent/` project

## Findings

- `ModelArmorPlugin` in ADK 2.17.1 (`google/adk/integrations/model_armor/_plugin.py`, `after_model_callback`) removes the text from partial streamed responses and checks only the complete answer. It does not check an answer piece by piece, so the fallback from the spec (Model Armor's streaming method, called from our own plugin) looks necessary. Read in the source, not yet run against Model Armor.
- It needs the `google-cloud-modelarmor` package, which `agent/` does not install yet.
