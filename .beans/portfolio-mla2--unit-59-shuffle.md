---
# portfolio-mla2
title: 'Unit 5.9: Shuffle'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-29T14:25:12Z
parent: portfolio-349l
blocked_by:
    - portfolio-rg5l
    - portfolio-xnrf
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

Shuffle, on the left of the control row, deals a new random order and releases every held card. The cards move to their new places with View Transitions (a call that starts one, beside the router's route transitions); where the browser lacks them, and under reduced motion, they reappear in the new order at once.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] Shuffle changes the order and every card shows its front afterwards
- [x] The move is animated where View Transitions exist; instant otherwise and under reduced motion
- [x] "Shuffle" comes from the messages
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-rg5l (Unit 5.5: Copy takeovers)
- portfolio-xnrf (Unit 5.7: Holding a Takeover card open)


## Summary of Changes

- New `TakeoverBoard` (domain/what-i-do/takeover-board/): owns the deal (a random order and a deal number), renders the control row (Shuffle left, Copy takeovers right) over the cards. The page now renders the heading and the board only.
- Shuffle calls `startTransition` with a new deal. The cards are keyed by deal and Takeover, so a new deal remounts them: held cards come back with their front up. `reshuffled` never returns the current order. Two clicks before a render deal twice (the update reads the last deal).
- Each card sits in an Octane `<ViewTransition>` named by its Takeover; the stylesheet gives the group animation 450ms and none under reduced motion. Checked in Chromium: the transition starts and moves the cards; with reduced motion no animation plays; without the API the order changes at once.
- "Shuffle" is the message `what-i-do.shuffle`. `shuffled` moved from the cards to the board; `TakeoverCards` shows the order it is given.
- Left as they are, for the Owner: the page still calls `useIntl` for its heading (before this bean); `CopyTakeovers` and `TakeoverCards` are now only used by the board and could sit inside its folder; `ShuffleButton` repeats `CopyButton`'s styling and could share a `ui/` button when Skills gets its Shuffle.


## Follow-up (Owner's review)

- `Heading` takes a message id (`message`) and calls `useIntl` itself, so no page needs the hook for its heading; every page uses it that way. `WhatIDoPage`, `AboutPage` and `ChatWithMePage` call no hooks now.
- New `ui/action-button` (`ActionButton`, `ACTION_BUTTON_PANELS`): the page-coloured control button. `CopyButton` (status + button) and `ShuffleButton` use it; `COPY_BUTTON_PANELS` is gone.
- `CopyTakeovers` and `TakeoverCards` now sit inside `takeover-board/`, their only consumer.
- The 450ms is the token `--shuffle-move` in `styles/tokens.css`.


- The controls and the cards share one grid (`takeover-board`: centred columns, the controls over all of them, the cards a subgrid with its own row gap), so Shuffle and Copy takeovers end at the cards' edges, not the page's.
