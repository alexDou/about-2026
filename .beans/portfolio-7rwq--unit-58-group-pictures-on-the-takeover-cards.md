---
# portfolio-7rwq
title: 'Unit 5.8: Group pictures on the Takeover cards'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-29T13:33:14Z
parent: portfolio-349l
blocked_by:
    - portfolio-lo13
    - portfolio-s2ln
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

Each card's front shows its group's picture (portfolio-s2ln) behind the text, at the opacity settled in the prototype, so it never competes with the group name or the title.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] Each group's front carries its own picture; the back carries none
- [x] The pictures live in the card component's `media/`; the test checks each file exists
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-lo13 (Unit 5.6: Takeover cards that flip on hover)
- portfolio-s2ln (Unit 5.1: Takeover group pictures)

## Summary of Changes

- The six group pictures (from portfolio-s2ln) moved into `takeover-card/media/` (`system-design.svg`, `ai.svg`, `frontend.svg`, `backend.svg`, `cloud-devops.svg`, `rnd-teamwork.png`).
- Each group's front paints its own picture in the stylesheet, no extra element: the front's colour, the picture contained and centred in the content box, and over it a veil of the group colour at 1 − strength (`--takeover-card-veil`, `color-mix`). Strength per group as the spec settles it: Frontend and R&D 0.14, System design and AI 0.08, Backend and Cloud & DevOps 0.07. The back carries none.
- `png` added to the `asset/resource` rule in `rspack.config.ts` (the R&D picture is a PNG; CSS `url()` per group rule, since the bundler does not rewrite a `url()` in a custom property).
- Stylesheet tests: each group's file exists and is the second layer under the veil, strength per group, the veil's 1 − strength relation, `media/` holds exactly the six, the back has no picture.
- Spec line 322 updated to the shipped file names.
- Checked in Chromium (production build): all six pictures show behind the text; E2E suite passes. The R&D PNG (276 KB) is the heaviest asset; kept as approved in portfolio-s2ln.
