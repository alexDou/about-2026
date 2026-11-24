---
# portfolio-hv6d
title: 'Unit 5.0: Takeover card prototype'
status: completed
type: task
priority: normal
created_at: 2026-11-24T12:54:51Z
updated_at: 2026-11-24T16:41:47Z
parent: portfolio-349l
---

A throwaway UI prototype (the `prototype` skill, UI branch) of the What I do page, to settle the card's look before the breakdown. Spec: docs_src/specs/units.md#unit-5-what-i-do ("Decided"). Content: the agreed list of Takeovers (kept locally, not in the repo). Group pictures: the raw files in support_files/what-i-do/categories/ as placeholders until the pictures bean delivers.

Questions it answers, each shown to the Owner as variants:
- Card size and title size; the group's name in the top-right corner.
- Six group colours (the agent's proposal) and the back's lighter shades, dark text at 4.5:1 or better.
- The picture's opacity: in the background, never competing with the text.
- The back: text centred vertically, aligned left, smaller font and padding. First try to fit every back, the longest at 533 characters, in the card's size with these alone. Only if that fails: the card grows when flipped, animated, over the row below.
- The flip as decided in the spec (hover, pin and crossed-out unpin icon, Enter and Escape, the focus moves, "See details" and taps on touch); check that a click can tell a mouse from a tap (the click event's pointer type) in Chromium, Firefox and Safari.
- Shuffle with View Transitions, and the Shuffle / Copy takeovers row.

- [x] Prototype as a static HTML page in support_files/what-i-do/cards-draft/, opened in a browser
- [x] Owner's verdict on each question, recorded here and in the spec
- [x] Prototype captured on a throwaway branch, pointer left here: local branch `proto-what-i-do-cards` (5c69e23), never pushed; thrown away after the real implementation. The files also stay in support_files/what-i-do/cards-draft/.

## Prototype

- Where: `support_files/what-i-do/cards-draft/` (git-ignored, like the About drafts). `index.html` opens in a browser, no build, no server. `build.py` makes its inputs: `takeovers.js` from the local foundation list, and the placeholder pictures in `media/` (the raw `categories/` files as white strokes on transparency).
- Decided: the card keeps the source's size, 400 × 220, with no size variants. A back longer than the card grows in height only, with an animation, and pushes the rows below down by its extra height, in step with the growth; they move back up as it shrinks. The card beside it in the same row stays put.
- How a card grows: the front stays 220 high, so its picture and title never move. A back that grows starts its text at the top, so growing only uncovers more of it. Opening turns the card, then grows it; closing shrinks it, then turns it back.
- The bar switches: colours (A deep, B light, each group's contrast shown), title size, back text size and padding, picture opacity and stroke, grow moves (turn then grow, overlap, together), turn easing, speed, hover delay, Shuffle (close then move, or together), simulated touch and reduced motion. It also shows which backs grow and the last click's pointer type. Every setting is in the URL.

## Findings

- Fit at 0.875rem with tight padding: 1 of 36 backs grows on a 400px card (AI-driven development process, 534 characters, 279px). On a 390px phone, 6 of 36 grow.
- Mouse versus tap, checked in Playwright: Chromium and Firefox both give the click as a `PointerEvent` with `pointerType` `mouse` or `touch`. WebKit did not run on this machine (missing system libraries), so Safari is checked on a device. As a fallback, the prototype uses the last `pointerdown`'s type when a click has none.
- Hover, pin and unpin, Enter (focus to unpin), Escape (focus back to the front), taps on touch, Shuffle with View Transitions and reduced motion: all work in Chromium and Firefox, with no page errors.

## Verdicts

- Backend's colour (A deep): #505652 (white title 7.0:1), its back #ced0cf (dark text 9.5:1).
- Every other question: the prototype's current settings, as the spec's "Card design" records them (palette A deep, title 1.6rem, back 0.875rem with tight padding, picture opacity 0.14 in light strokes, turn then grow, smooth easing, normal speed, 120ms hover delay, Shuffle closes the held cards, then moves).
- A long back pushes the rows below down (accepted over the overlay).

## Summary of Changes

- A static HTML prototype of the What I do cards in support_files/what-i-do/cards-draft/: 36 Takeovers from the local list, placeholder pictures, every decided behaviour, and a bar to compare the open questions.
- Settled with the Owner: the card keeps the source's 400 × 220; a long back grows the card in height only and pushes the rows below down; colours, sizes, opacity and timings as in the spec's new "Card design" section (Backend #505652).
- Mouse versus tap checked in Chromium and Firefox (Playwright): the click's `pointerType` tells them apart. Safari is still to be checked on a real device.
- portfolio-s2ln notes its target: light strokes at opacity 0.14.
