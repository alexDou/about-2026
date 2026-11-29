---
# portfolio-349l
title: 'Unit 5: What I do'
status: completed
type: epic
priority: normal
created_at: 2026-11-06T20:27:21Z
updated_at: 2026-11-29T14:56:15Z
parent: portfolio-4ur0
blocked_by:
    - portfolio-m9gt
---

The 36 Takeovers in 6 Takeover groups of 6: Frontend, Backend, System design, R&D & teamwork, AI, Cloud & DevOps. Each Takeover is a flip card: group and title on the front; description and, where they fit, Benefits on the back. Spec: docs_src/specs/units.md#unit-5-what-i-do.

The agreed list of Takeovers goes into the message file in 5.1.

Decisions: the spec's "Decided". First: the prototype (portfolio-hv6d), then the group pictures (portfolio-s2ln).


## Summary of Changes

What I do shipped: 36 Takeovers in 6 groups as flip cards on hover, held open by a click or tap, with group pictures, Shuffle and Copy takeovers, the count on Explore, and the content contract with its message file. E2E covers cards, hover, pin, keyboard, touch, Shuffle, Copy and reduced motion (133 passed, 2 skipped). The two Safari (WebKit) scenarios skip on hosts without WebKit; running them is tech debt (portfolio-n801, under portfolio-fg5a).
