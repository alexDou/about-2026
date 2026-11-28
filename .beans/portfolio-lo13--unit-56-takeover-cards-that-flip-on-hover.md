---
# portfolio-lo13
title: 'Unit 5.6: Takeover cards that flip on hover'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-24T13:52:15Z
updated_at: 2026-11-28T20:08:32Z
parent: portfolio-349l
blocked_by:
    - portfolio-ytti
    - portfolio-hv6d
---

## Parent

portfolio-349l (Unit 5: What I do). Design: the Unit 5 section of `docs_src/specs/units.md` ("Decided"). Vocabulary: `CONTEXT.md` (Takeover, Takeover group, Benefits). Text: FormatJS messages (ADR 0003), content as static frontend JSON (ADR 0001).

## What to build

Every Takeover as a flip card, in random order when the page opens. Front: the group's name in the top-right corner, the title in the centre, on the group's own colour. Back: the text centred vertically and aligned left, Benefits where there are any, on a lighter shade of the group's colour with dark text at 4.5:1 or better. On desktop, hovering a card shows its back and leaving shows the front. Under reduced motion a card fades instead of turning. Card size, title size, colours and how a long back fits (or grows over the row below) follow the prototype's verdict in portfolio-hv6d.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] Every Takeover in the content shows as one card; the order is random per page open
- [x] Front and back show the parts above; Benefits only where the Takeover has them
- [x] Hover flips on pointers that hover; reduced motion fades
- [x] The six group colours and their back shades as settled in the prototype, contrast checked
- [x] `scripts/verify.sh` GREEN

## Blocked by

- portfolio-ytti (Unit 5.2: Takeover content contract)
- portfolio-hv6d (Unit 5.0: Takeover card prototype)

## Summary of Changes

- `components/domain/what-i-do/takeover-cards/`: `TakeoverCards` (a `ul` grid of 400px columns, centred, `align-items: start`) deals the Takeovers in a random order once per mount (`shuffled`, Fisher–Yates, in `utils.ts`); `takeover-card/` renders one card: the group name top right and the title as an `h2` on the front, the description and, where there are some, a "Benefits:" line on the back.
- The card is the prototype ported to CSS only (no measuring): both faces in the first grid row, the back spanning a second row that goes 0fr to 1fr while open, so a long back grows the card in height only and pushes the rows below; `justify-content: safe center` starts a long back at the top. Opening: 120ms hover delay, turn (500ms), then grow (420ms); closing: shrink, then turn. Every card waits the shrink before turning back (accepted). Reduced motion fades in 250ms, the height changes while the back is hidden.
- Hover is the card's own state from `onPointerEnter`/`onPointerLeave`, mouse only; touch and pen never turn a card.
- The six group colours and back shades from the spec in the card's stylesheet; a stylesheet test checks 4.5:1 or better on both faces of every group. The group name keeps the spec's full `#f4f8f7` (the prototype's 0.85 opacity would drop Frontend to 4.79:1, under the spec's 5.9:1).
- `what-i-do.copyBenefits` renamed `what-i-do.benefits`, shared by Copy takeovers and the cards.
- Checked in Chromium and Firefox (Playwright, production build): the 534-character back grows 220 to 279px after the turn, the row below follows, the neighbour stays put, and closing shrinks then turns. E2E suite passes.
