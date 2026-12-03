---
# portfolio-219r
title: Conditional classes as arrays; drop classnames
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-03T06:33:39Z
updated_at: 2026-12-03T06:36:21Z
parent: portfolio-vqi0
---

## Context

Octane's `class` composes clsx-style: an array of strings, with falsy values dropped (`class={[styles["heading"], visuallyHidden && styles["heading--visually-hidden"]]}`). Most components already write conditional classes this way. Six still go through the `classnames` package (`cx(...)`), which the array makes unneeded.

## What to build

- Convert every `cx(...)` to a `class={[...]}` array, with the same classes in the same order: `components/ui/action-button/ActionButton.tsrx`, `components/ui/walking-toggle/WalkingToggle.tsrx` (2), `components/ui/social-links/SocialLinks.tsrx` (2), `components/domain/what-i-do/takeover-board/takeover-cards/takeover-card/pin-button/PinButton.tsrx`, `components/domain/explore/panel/Panel.tsrx`, `components/domain/explore/slot/Slot.tsrx`.
- Remove the `classnames` dependency (`package.json`, lockfile).
- `.claude/rules/frontend.md` ("Class names") shows the array form in its modifier example instead of `cx(...)`.

## Acceptance criteria

- [x] No `classnames` import and no `cx(` left in `frontend/`; `classnames` gone from `package.json` and the lockfile
- [x] The converted components render the same classes (existing tests stay green, unchanged)
- [x] `frontend.md` example uses the array form
- [x] `scripts/verify.sh` GREEN; E2E run, as the touched components are visible

## Summary of Changes

- The 8 `cx(...)` calls in ActionButton, WalkingToggle, SocialLinks, PinButton, Panel and Slot are `class={[...]}` arrays, same classes in the same order.
- `classnames` removed from `package.json` and `pnpm-lock.yaml`.
- `.claude/rules/frontend.md` ("Class names") shows the array form and how a conditional class goes in it; `docs_src/specs/units.md` no longer names `classnames`.
- Existing tests unchanged and green; E2E 138 passed, 2 skipped (pre-existing skips).
