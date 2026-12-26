---
# portfolio-7x8l
title: 'Unit 8.5: the Cloud Skill no longer names Firestore'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-26T10:36:00Z
parent: portfolio-a028
---

## Parent

portfolio-fg5a Tech debt. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Cloud Skill's overview says the site runs on "Cloud Run, Firestore and Cloud Storage, with ADK for the agent". Firestore is not used (ADRs 0005 and 0007), and the API runs on Cloudflare (ADR 0006). The new wording is the Owner's to approve.

## Acceptance criteria

- [x] Wording approved by the Owner: "Cloud Run and Cloud Storage, with ADK for the agent: part of the stack this site runs on."
- [x] `skills.json` updated
- [x] scripts/verify.sh GREEN

## Blocked by

- None (can start immediately)

## Summary of Changes

- `frontend/src/i18n/en/skills.json`: the Google Cloud Skill overview has the approved wording and no longer names Firestore.
- The gate ran GREEN on a clean checkout of `main` with only this change, because other beans were in progress in the working tree.
