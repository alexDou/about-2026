---
# portfolio-s2ln
title: 'Unit 5.1: Takeover group pictures'
status: completed
type: task
priority: normal
created_at: 2026-11-24T12:55:02Z
updated_at: 2026-11-24T17:46:35Z
parent: portfolio-349l
blocked_by:
    - portfolio-hv6d
---

The six group pictures that sit behind each card's front, drawn by the agent after the references in support_files/what-i-do/categories/. Our own work: no licence file. Spec: docs_src/specs/units.md#unit-5-what-i-do.

- Black and white, as SVG. Where an SVG is not practical (the R&D picture, `rnd.png`), a transparent PNG.
- Shown at a low opacity, so they stay in the background and never compete with the text; the opacity found in the prototype (portfolio-hv6d) is the target.
- By group: System design `architecture.png`, AI `ai.png`, Frontend `frontend.png` (the world map), Backend `backend.png`, Cloud & DevOps `cicd.png`, R&D & teamwork `rnd.png`.
- Where they land: the Takeover card component's `media/` once the breakdown names it; until then in support_files/what-i-do/pictures/ for the Owner's review.

- [x] System design
- [x] AI
- [x] Frontend
- [x] Backend
- [x] Cloud & DevOps
- [x] R&D & teamwork (transparent PNG)
- [x] Owner approves the six


Target from the prototype (portfolio-hv6d): the strokes show light on the group colours, at opacity 0.14 (spec, "Card design").

## Notes

- Drawn into `support_files/what-i-do/pictures/` (git-ignored): `system-design.svg`, `ai.svg`, `frontend.svg`, `backend.svg`, `cloud-devops.svg`, `rnd-teamwork.png`. `review.html` there shows each one at full strength and on its card colour.
- One colour each: white on transparency. Every SVG has `width` and `height` beside its `viewBox`, so no browser can stretch it.
- `build/build.py` draws them all; rerun it after a change. System design is a frequency-3 geodesic sphere, front edges strong and back edges faint. AI is a 5-5-5-5-3 network of rings and arrows, with the broken bracket over the hidden layers. Backend and Cloud & DevOps are hand-built icon paths.
- The world map is drawn from Natural Earth 1:50m land (public domain, no attribution needed, so still no licence file): Miller projection, 84°N to 57°S, no Antarctica, coastlines smoothed into curves.
- R&D & teamwork is generated (a lobed city of blocks and streets in a halo of fibres), saved as grey plus alpha: 270 KB at 660 × 620. The five SVGs total about 59 KB, the map 47 KB of that.
- At one opacity the solid icons and the line drawings read stronger than the soft R&D picture and the thin map, so the strength is per group (below).

## Summary of Changes

- Six group pictures drawn and approved, in `support_files/what-i-do/pictures/` until the Takeover card component's `media/` exists (portfolio-7rwq moves them): five SVGs (about 58 KB together) and the R&D PNG (270 KB).
- Shown in the cards prototype (portfolio-hv6d), which now settles how they sit on a card: contained and centred inside the front's padding of 1rem × 1.8rem, proportions kept (measured in Chromium and Firefox).
- Strength per group, as an opacity: Frontend and R&D & teamwork 0.14, System design and AI 0.08, Backend and Cloud & DevOps 0.07. This replaces the single 0.14 target.
- No extra element for the picture: the front's own background is the group colour, the picture, and a veil of the group colour at 1 − the strength over it. `background-color` alone cannot fade a picture (it paints under the images) and `background-blend-mode` gives no strength control.
- Spec updated: Unit 5 "Card design" (front padding, picture).
