---
# portfolio-ii5o
title: 'Unit 5.N: What I do E2E and Definition of Done'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-29T14:46:37Z
parent: portfolio-349l
blocked_by:
    - portfolio-n5js
    - portfolio-f0ce
    - portfolio-7rwq
    - portfolio-mla2
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

The whole What I do feature in one Cucumber + Playwright pass on the frontend build (no backend: the content is static). It checks the Definition of Done and brings the epic's body up to date.

## Acceptance criteria

- [x] A Visitor sees every Takeover as a card, with its group name and title
- [x] Hover shows a card's back on desktop; leaving shows the front
- [x] The pin holds a card, the unpin releases it
- [x] A mouse click and a tap are told apart in Safari (WebKit): the click has no pointer type there, so the last pointerdown decides (moved from 5.7, checked in Chromium and Firefox only). The real WebKit run is deferred to portfolio-n801 by the Owner; the same event sequence is checked in Chromium here
- [x] Tab and Enter hold a card, Escape releases it and the panel stays open; Escape with no held card closes the panel
- [x] On a touch screen, "See details" shows and a tap holds a card; the unpin releases it
- [x] Shuffle changes the order and releases every held card
- [x] Copy takeovers puts the agreed text on the clipboard
- [x] Explore's sublabel shows the Takeover count
- [x] Reduced motion: no turning, no moving cards
- [x] `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e` passes

## Blocked by

- portfolio-n5js (Unit 5.3: Takeover content)
- portfolio-f0ce (Unit 5.4: Takeover count on Explore)
- portfolio-7rwq (Unit 5.8: Group pictures on the Takeover cards)
- portfolio-mla2 (Unit 5.9: Shuffle)

## Notes

- `frontend/e2e/features/what-i-do.feature` and `steps/what-i-do.steps.ts` cover every criterion; `support/messages.ts` reads the message file (also used by the Explore sublabel step).
- **Safari (WebKit) not run here**: this host lacks WebKit's system libraries (ICU 74, libxml2, libjxl; Kali ships other versions), so the two `Safari (WebKit)` scenarios skip and log why. Set `REQUIRE_WEBKIT=1` to fail instead of skip. The branch they target (a click with no `pointerType`, the last pointerdown decides) is checked in Chromium by dispatching the same event sequence; with the fallback broken that scenario fails. That criterion stays unticked until the two scenarios have run on a host with WebKit (`pnpm exec playwright install --with-deps webkit`).
- Copy takeovers: the scenario checks groups in order and each group's Takeovers with description and Benefits line; the order within a group (message-file order) is covered by the `buildTakeoversText` unit tests, since the JSON key order is not the content order.

## Summary of Changes

- Added `frontend/e2e/features/what-i-do.feature` and `steps/what-i-do.steps.ts`: cards with group and title, hover, pin and unpin, mouse click vs tap, Tab/Enter/Escape, touch ("See details", tap, unpin), Shuffle (new order, releases held cards), Copy takeovers, Explore sublabel count, reduced motion and motion.
- Added `support/messages.ts` (reads the What I do message file; the Explore sublabel step uses it too) and `PortfolioWorld.reopen()` for touch-screen and WebKit contexts.
- The no-`pointerType` click branch is checked in Chromium by dispatching Safari's event sequence; it fails when the fallback is broken.
- Safari (WebKit): the two `Safari (WebKit)` scenarios stay in the feature and skip where WebKit cannot start (`REQUIRE_WEBKIT=1` makes them fail). Running them for real is deferred to portfolio-n801.
- `scripts/verify.sh` GREEN; `pnpm --dir frontend e2e`: 133 passed, 2 skipped (WebKit).
