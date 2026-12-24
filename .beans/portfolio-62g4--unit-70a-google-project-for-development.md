---
# portfolio-62g4
title: 'Unit 7.0a: Google project for development'
status: todo
type: task
tags:
    - ready-for-human
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T12:29:09Z
parent: portfolio-h69y
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Google side the Agent needs to run on a development machine: a project, a Gemini key with prepaid credit, and a Model Armor template. Accounts, billing and payment are the Owner's to set up. Nothing is deployed.

## Acceptance criteria

- [ ] Google Cloud project with a billing account and a budget alert
- [ ] Gemini API on the paid tier: $5 prepaid, auto-reload off
- [ ] Model Armor API on; prompt and response templates in `europe-west1` with prompt injection and jailbreak detection, sensitive data protection and `enableMultiLanguageDetection`; the templates' own logging of messages stays off
- [ ] Keys and names only in git-ignored local files; the list of names is in `agent/README.md` once Unit 7.0b creates it

## Blocked by

- None (can start immediately)
