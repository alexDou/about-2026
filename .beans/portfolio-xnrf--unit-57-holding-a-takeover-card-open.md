---
# portfolio-xnrf
title: 'Unit 5.7: Holding a Takeover card open'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-29T13:27:28Z
parent: portfolio-349l
blocked_by:
    - portfolio-lo13
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

A card can be held with its back up. Desktop: the back's top-right pin holds the card and turns into a crossed-out pin; the unpin flips it back; any other mouse click on the card does nothing. Keyboard: the front is a button reached with Tab (the role goes while the card is held); Enter flips and holds it and focus moves to the unpin button (a `focus()` call); Escape on a focused held card, or the unpin, flips it back and focus returns to the front, while the Expanded panel stays open; Escape anywhere else closes the panel as before. Touch: the front shows "See details" in italics at the bottom; a tap on the front flips and holds the card; the pin is hidden and only the unpin flips it back; other taps on the back do nothing. Several cards can be held at once.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] Pin and unpin icons with accessible names from the messages
- [x] Enter, Escape and the focus moves as above; the panel closes on Escape only when no held card has focus
- [x] A mouse click and a tap are told apart (the click's pointer type), checked in Chromium and Firefox; the Safari check moved to 5.N (portfolio-ii5o): WebKit does not launch on this machine
- [x] "See details" shows on touch screens only
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-lo13 (Unit 5.6: Takeover cards that flip on hover)

## Notes from 5.6

- The hidden face is not `inert` yet: both faces are in the accessibility tree and the back's text can be selected while the front shows. The prototype makes the hidden face `inert`; that goes with the role switching here.
- Hover sets the `takeover-card--open` class at once and CSS waits the 120ms before the turn, so anything tied to the open state (the role) changes 120ms before the card visibly turns.

## Summary of Changes

- `takeover-card/`: a card is held by the pin (mouse), Enter on its front (focus moves to the unpin, `focus()` after the commit) or a tap/pen/assistive click on its front. The unpin, or Escape on the focused unpin, lets it go, returns the focus to the front and stops the key there, so the Expanded panel stays open; any other Escape reaches the panel. While held the front has no `role`/`tabindex` and is `inert`; the back is `inert` unless the card is open (hover or held). A mouse click on the front does nothing. The unpin only lets go of the hold: under a still-hovering mouse the card stays open until the pointer leaves. Held Enter does not click the unpin by repeating.
- Mouse versus tap: `utils.ts` `clickPointerType` takes the click's own `pointerType`, else (no such field, Safari) the last pointerdown's, else none when `detail` is 0.
- `hooks/use-card-state/`: the card's state as a hook (`cardIsOpen`, `cardIsHeld`, `hoverCard`, `unhoverCard`, `holdCard`, `holdCardByKeyboard`, `releaseCard`, and the `frontRef`/`pinRef` the focus lands on). The pointer-type reading of a click stays in the card.
- `pin-button/` (new sub-component): the pin and the crossed-out unpin (our own SVG drawings in `media/`), named from the messages `what-i-do.pin`/`unpin`; hidden on touch screens (`hover: none`) unless held. "See details" (`what-i-do.seeDetails`) shows on the front on touch screens only.
- Checked in Chromium and Firefox (Playwright, production build): hover, pin, unpin under the mouse, Enter, Escape, touch taps, See details; the 534-character back still grows 220 to 279px.

## Not done here

- Safari: WebKit does not launch on this machine (missing system libraries), so the mouse-versus-tap check in Safari is covered by unit tests of the pointerdown fallback only. The check itself moved to 5.N (portfolio-ii5o), on a device or in WebKit.

## Decisions to confirm

- The front's role follows `held` (the bean's wording), not the open class, so on hover both faces stay in the accessibility tree until the mouse leaves.
- Pen and a click with no pointer (screen reader) count as a tap; focus returns to the front after any unpin, mouse and touch too.
- Decided with the Owner: the unpin does not flip the card; it only lets go of the hold, so the spec's "flips back on the unpin click" holds only while no mouse is over the card.
