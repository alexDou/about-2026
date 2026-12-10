---
# portfolio-4i46
title: 'R&D group picture: a framing-gesture SVG'
status: completed
type: task
priority: normal
created_at: 2026-12-10T07:42:02Z
updated_at: 2026-12-10T08:03:48Z
parent: portfolio-vqi0
---

Replace the R&D & teamwork group's picture on the Takeover card front with an SVG: a framing gesture drawn as plain lines, the shape two hands make when they frame a scene. No hands, no text, no letters.

## Scope

- New `rnd-teamwork.svg` in `components/domain/what-i-do/takeover-board/takeover-cards/takeover-card/media/`, replacing `rnd-teamwork.png` (deleted).
- The shape: two L-shaped brackets forming a landscape rectangle. One bracket holds the top and left sides, the other the bottom and right sides; their free ends meet at the top-right and bottom-left corners with a small gap, the way fingertips touch a thumb. Thick strokes, round caps and joins, empty inside. Ruler ticks along the inner edge of each bar, pointing into the rectangle: short ones at even steps, every fifth one longer, no numbers.
- Style like the other group pictures: white on transparency, no fill behind, drawn by the agent.
- `styles.module.css` points the `rnd` front at the SVG; strength stays 0.14 unless the Owner says otherwise after seeing it.
- `units.md` Unit 5 lists the R&D picture as `rnd-teamwork.svg` and drops the "where an SVG is not practical, a PNG" exception.

## Checklist

- [x] styles.test.ts expects `rnd-teamwork.svg` (red)
- [x] rnd-teamwork.svg drawn; rnd-teamwork.png removed
- [x] styles.module.css uses the SVG (green)
- [x] units.md updated
- [x] Owner approves the look on the running site
- [x] scripts/verify.sh GREEN

## Summary of Changes

- takeover-card/media/rnd-teamwork.svg: two white L-shaped brackets outlining a rectangle, ends meeting with a small gap at the top-right and bottom-left corners, ruler ticks along the inner edges (every fifth longer), no numbers. Replaces rnd-teamwork.png.
- styles.module.css: the rnd front uses the SVG; strength stays 0.14. styles.test.ts expects the SVG.
- units.md (Unit 5): the R&D picture is rnd-teamwork.svg; the PNG exception is gone.
