---
# portfolio-xzp4
title: Sync Takeover texts with the Owner's edits
status: in-progress
type: task
priority: normal
created_at: 2026-12-09T11:25:44Z
updated_at: 2026-12-09T11:27:07Z
parent: portfolio-vqi0
---

Bring the Owner's latest Takeover texts into the What I do message file, typos fixed, and keep the Owner's local Takeovers notes matching the site.

## Scope

- 21 cards whose text the Owner changed: Frontend (Performance and SEO, Real-time user interfaces, Accessible responsive user interfaces, Micro-frontends), Backend (all six), System design (all six), R&D & teamwork (Prototyping Benefits, Emerging technologies, Experience exchange), AI (AI features, Reliable, safe and affordable AI).
- Spelling and grammar fixes only; the Owner's wording stays.
- Application modernisation gains Benefits; Database optimisation loses its Benefits; Micro-frontends keeps its Benefits.
- Title of businessRequirements: "From business requirements to software". Other titles stay.
- The local notes get the site's text for every card, so both places match.

## Checklist

- [x] Message texts updated in what-i-do.json
- [x] Benefits ids updated in the What I do content
- [x] Local notes match the site
- [x] scripts/verify.sh GREEN


## Summary of Changes

- what-i-do.json: new texts for the 21 cards, spelling and grammar fixed; businessRequirements title is "From business requirements to software"; applicationModernisation.benefits added, databaseOptimisation.benefits removed.
- content.ts: Benefits id moved from databaseOptimisation to applicationModernisation.
- Deleted portfolio-dzbr: the RESTful APIs card no longer mentions the Skills page.
- The local notes list all 36 cards as the site shows them.
