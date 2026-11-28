---
# portfolio-n5js
title: 'Unit 5.3: Takeover content'
status: completed
type: task
priority: normal
tags:
    - ready-for-human
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-28T16:22:09Z
parent: portfolio-349l
blocked_by:
    - portfolio-ytti
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

The real Takeovers in the message file: the agreed list, every card's title, description and Benefits approved by the Owner. Drafts are shown in the session; only approved text is committed.

## Acceptance criteria

- [x] Every Takeover's text approved by the Owner before it lands in the file
- [x] No placeholder left; the 5.2 test passes
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-ytti (Unit 5.2: Takeover content contract)

## Summary of Changes

- `i18n/en/what-i-do.json`: the 36 approved Takeovers replace the placeholders, six per group in copy order (System design, AI, Frontend, Backend, Cloud & DevOps, R&D & teamwork). Each has a title and a description; 11 also have Benefits. Compiled with the FormatJS CLI.
- `content/config.ts` and `content/content.ts`: the real Takeover ids and their groups; the Benefits message is named where a card has one.
- `content/_specs_/content.test.ts`: no placeholder text left, each Benefits id is its own card's, and the id list follows the content order.
- Follow-up for the cards: a link to the Skills page in the RESTful APIs card needs rich text in the messages, which the contract does not have yet. Plain text for now.
