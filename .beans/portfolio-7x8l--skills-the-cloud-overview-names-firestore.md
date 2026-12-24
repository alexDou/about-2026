---
# portfolio-7x8l
title: 'Skills: the Cloud overview names Firestore'
status: todo
type: task
tags:
    - needs-info
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-fg5a
---

## Parent

portfolio-fg5a Tech debt. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Cloud Skill's overview says the site runs on "Cloud Run, Firestore and Cloud Storage, with ADK for the agent". Firestore is not used (ADRs 0005 and 0007), and the API runs on Cloudflare (ADR 0006). The new wording is the Owner's to approve.

## Acceptance criteria

- [ ] Wording approved by the Owner
- [ ] `skills.json` updated
- [ ] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)
