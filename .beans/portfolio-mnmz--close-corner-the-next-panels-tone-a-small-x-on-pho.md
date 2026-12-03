---
# portfolio-mnmz
title: 'Close button: a round (x) in the next Panel''s colour'
status: in-progress
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-11-18T07:24:23Z
updated_at: 2026-12-03T06:51:24Z
parent: portfolio-vqi0
---

## Context

Owner request (2026-11-18), raised while prototyping the walking toggle (portfolio-r41n), revised 2026-12-03. The Expanded panel's close button is `CornerButton` (`components/ui/corner-button/`), used by `ExpandedPanel`: a 24px peeled corner whose flap is the accent red. It is replaced, on every width, by a small round (x) button.

## What to build

- A ui component `CloseButton` (`components/ui/close-button/`): a 24×24 button drawn in one SVG, a transparent circle with a thin outer ring, a thin inner ring and an (x) with rounded ends inside the inner ring. It takes plain text (`label`), `onClick` and an optional `tone` (`CLOSE_BUTTON_TONES`): the rings and (x) in that Panel's text colour (`--text-on-dark` / `--text-on-light`). Without a tone it is drawn in the surrounding text colour.
- The Expanded panel draws it in the tone of the Panel next to the open one, in Explore order, so the rings and (x) take that Panel's text colour: What I do → Skills, Skills → Chat with me, Chat with me → Contact. Two Panels keep their own tone: About, as What I do's text colour is About's own ground (drawn in What I do's colour, `--panel-what-i-do`, which is `--text-on-dark`), and Contact, as About's light text colour falls below 3:1 on it (drawn dark, `--text-on-light`). One map, `CLOSE_TONE_BY_PANEL`.
- Position: sticky in the Expanded panel's top-right corner on every width, the same fixed gap from the top and from the right edge: (side padding − button size) / 2, so where the page's content reaches its side padding (phones, narrow panels) the button sits centred in that padding, clear of the content.
- `CornerButton` and its accent token go, as nothing uses them any more.

## Decisions

- The circle is transparent on every Panel (revised 2026-12-03): it reads better than a disc in the next Panel's colour. The rings and (x) keep the next Panel's text colour, but What I do's colour on About and the dark text colour on Contact, where About's light one would give 2.78:1. Against the open Panel every one passes WCAG 1.4.11: About 8.97:1, What I do 8.97:1, Skills 5.15:1, Chat with me 3.03:1, Contact 3.23:1.
- The gap is fixed, not derived from the panel's width: about 2px at the default root size.
- About's phone-only wider right padding, kept for the old corner, goes: every page has the standard side padding the gap is computed from.

## Acceptance criteria

- [x] Tests written first and red, then green (TDD)
- [x] A 24×24 round (x) closes the Expanded panel on every width; the peeled corner is gone
- [x] Its circle is transparent and its rings and (x) are in the next Panel's text colour (What I do's colour on About, dark on Contact), for each of the five Panels (CSS variables per tone, no hardcoded colours)
- [x] It stays in the top-right corner while the page scrolls, as far from the top as from the edge, clear of the page's content
- [x] `scripts/verify.sh` GREEN; E2E run, as the change is visible

## Blocked by

- None (can start immediately)

## Summary of Changes

- New ui `CloseButton` (`components/ui/close-button/`): one 24×24 SVG (transparent circle, outer and inner ring, round-ended (x)), with an optional `tone` (`CLOSE_BUTTON_TONES`) that draws the rings and (x) in a Panel's text colour, `--text-on-dark` / `--text-on-light`; a hover tints the circle with that colour. The colours are mapped in its own stylesheet, as the build renames custom properties declared in a CSS Module, so they cannot pass from one module to another.
- Explore passes `closeTone` (`CLOSE_TONE_BY_PANEL` in `config.ts`: the next Panel's tone, their own on About and Contact) to `ExpandedPanel`, which renders the button sticky in its top-right corner with one fixed gap, (side padding − button size) / 2, on top and right.
- `CornerButton` and `--color-accent` removed; `--close-button-size` added to `tokens.css`. About loses its phone-only wider right padding.
- Tests: CloseButton (markup, tones), `nextPanel`, ExpandedPanel and Explore (the close tone of each Panel), stylesheets (gap, side padding, transparent circle), tokens; E2E: corner placement clear of the content on desktop, scrolled and phone, and the transparent circle and ink for all five Panels.
