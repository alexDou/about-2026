---
# portfolio-mnmz
title: 'Close button: a round (x) in the next Panel''s colour'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-18T07:24:23Z
updated_at: 2026-12-03T06:33:17Z
parent: portfolio-vqi0
---

## Context

Owner request (2026-11-18), raised while prototyping the walking toggle (portfolio-r41n), revised 2026-12-03. The Expanded panel's close button is `CornerButton` (`components/ui/corner-button/`), used by `ExpandedPanel`: a 24px peeled corner whose flap is the accent red. It is replaced, on every width, by a small round (x) button.

## What to build

- A ui component `CloseButton` (`components/ui/close-button/`): a 24×24 button drawn in one SVG, a filled circle with a thin outer ring, a thin inner ring and an (x) with rounded ends inside the inner ring. It takes plain text (`label`), `onClick` and an optional `tone` (`CLOSE_BUTTON_TONES`): the circle in that Panel's colour (`--panel-*`), the rings and (x) in that Panel's text colour (`--text-on-dark` / `--text-on-light`). Without a tone it is transparent, drawn in the surrounding text colour.
- The Expanded panel paints it in the tone of the Panel next to the open one, in Explore order (`PANEL_IDS`), wrapping around: About → What I do, What I do → Skills, Skills → Chat with me, Chat with me → Contact, Contact → About.
- Position: sticky in the Expanded panel's top-right corner on every width, the same fixed gap from the top and from the right edge: (side padding − button size) / 2, so where the page's content reaches its side padding (phones, narrow panels) the button sits centred in that padding, clear of the content.
- `CornerButton` and its accent token go, as nothing uses them any more.

## Decisions

- The rings and (x) take the next Panel's text colour, so the button reads as a piece of that Panel; every pair passes WCAG 1.4.11 inside the button (About 8.97:1, What I do 5.15:1, Skills 3.03:1, Chat with me 3.23:1, Contact 8.97:1). Against the open Panel, the fill keeps the plain Panel-to-Panel ratios (What I do 1.74:1, Skills 1.70:1, Chat with me 1.06:1 fall below 3:1); the Owner chose these colours knowing the ratios.
- The gap is fixed, not derived from the panel's width: about 2px at the default root size.
- About's phone-only wider right padding, kept for the old corner, goes: every page has the standard side padding the gap is computed from.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] A 24×24 round (x) closes the Expanded panel on every width; the peeled corner is gone
- [x] It is painted as the next Panel (its colour inside, its text colour for the rings and (x)), for each of the five Panels (CSS variables per tone, no hardcoded colours)
- [x] It stays in the top-right corner while the page scrolls, as far from the top as from the edge, clear of the page's content
- [x] `scripts/verify.sh` GREEN; E2E run, as the change is visible

## Blocked by

- None (can start immediately)

## Summary of Changes

- New ui `CloseButton` (`components/ui/close-button/`): one 24×24 SVG (filled circle, outer and inner ring, round-ended (x)), with an optional `tone` (`CLOSE_BUTTON_TONES`) that paints it as a Panel: `--panel-*` inside, `--text-on-dark` / `--text-on-light` for the rings and (x). The colours are mapped in its own stylesheet, as the build renames custom properties declared in a CSS Module, so they cannot pass from one module to another.
- Explore passes `nextTone` (via `nextPanel` in `utils.ts`, wrapping around `PANEL_IDS`) to `ExpandedPanel`, which renders the button sticky in its top-right corner with one fixed gap, (side padding − button size) / 2, on top and right.
- `CornerButton` and `--color-accent` removed; `--close-button-size` added to `tokens.css`. About loses its phone-only wider right padding.
- Tests: CloseButton (markup, tones), `nextPanel`, ExpandedPanel and Explore (tone of the next Panel), stylesheets (gap, side padding), tokens; E2E: corner placement clear of the content on desktop, scrolled and phone, and the painted colours for all five Panels.
