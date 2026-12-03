---
# portfolio-werw
title: One hook for SVG-safe ids
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-18T14:42:38Z
updated_at: 2026-12-03T04:51:34Z
parent: portfolio-vqi0
---

## Context

Raised by the code review of portfolio-r41n (2026-11-18). Five components make an SVG-safe id the same way: `useId().replace(/[^\w-]/g, "")`, so the id works inside `url(#…)` and `href="#…"`. Copies: `components/ui/animated-logo/AnimatedLogo.tsrx`, three badges under `components/domain/about/badges/`, `components/ui/walking-toggle/WalkingToggle.tsrx`.

## What to build

One domain-agnostic hook in the global `hooks/` (e.g. `hooks/use-svg-id/useSvgId.ts`), used by all five, with its own test (the id has only word characters and hyphens, and is unique per call site).

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] The five copies use the hook; no `useId().replace(` left in `src/`
- [x] `scripts/verify.sh` GREEN

## Blocked by

- None (can start immediately)

## Summary of Changes

- New global hook `hooks/use-svg-id/useSvgId.ts`: wraps `useId()` and keeps only word characters and hyphens, so the id works in `url(#…)` and `href="#…"`. Tested: allowed characters, one id per call site, stable across renders.
- AnimatedLogo, WalkingToggle, AiReadyBadge, ContractBadge and RemoteWorkBadge call `useSvgId()` instead of their own copy, imported through `@/hooks/use-svg-id`.
- Out of scope, left as is: AnimatedLogo still imports `use-animation-frame` by a relative path (pre-existing).
