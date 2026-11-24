---
# portfolio-ytti
title: 'Unit 5.2: Takeover content contract'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-24T17:56:26Z
parent: portfolio-349l
blocked_by:
    - portfolio-s2ln
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

The What I do content contract: the Takeover content type (Takeover group, title, description, optional Benefits), the six Takeover groups in copy order, a `what-i-do` message area with placeholder Takeovers, and the JSON validation test the later stages build on. The content belongs to the What I do page, as Skills' does.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] The six Takeover groups as named kinds, in copy order: System design, AI, Frontend, Backend, Cloud & DevOps, R&D & teamwork
- [x] Every Takeover has a known group, a title and a description message; Benefits optional
- [x] Takeover ids are unique; every message exists, formats and is used
- [x] No count is checked: neither the number of Takeovers nor a group's size
- [x] Placeholder content the test accepts, at least one Takeover per group, so later stages can build before the content lands
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-s2ln (Unit 5.1: Takeover group pictures): the prototype and the pictures come first


## Summary of Changes

- `pages/what-i-do/content/`: `config.ts` (`TAKEOVER_GROUPS` kinds, `TAKEOVER_GROUP_IDS` in copy order, placeholder `TAKEOVER_IDS`), `types.ts` (`Takeover`, `TakeoverGroup`, `WhatIDoContent`; `benefits` optional), `content.ts` (`WHAT_I_DO_CONTENT`: six groups, one Takeover list in copy order), `index.ts`.
- `i18n/en/what-i-do.json` (FormatJS AST, ids `what-i-do.*`), registered in `messages.ts`; the messages test lists the new area.
- `_specs_/content.test.ts`: messages exist, format and are all used; six groups in order; known group per Takeover; title and description present; Benefits optional; unique ids; one Takeover per group at least; no count checked.
- Placeholder content: one Takeover per group, Benefits on two. Bean 5.3 replaces it with the approved list.

- Review follow-ups: placeholder article typos fixed; tests no longer pin exact key sets or require Benefits both present and absent (beyond the bean).
- Note for 5.3/5.5: "cards in the order of the message file" means the order of the content array in `content.ts` (the JSON is alphabetical); Copy takeovers reads the content order.
