---
# portfolio-62g4
title: 'Unit 7.0a: Google project for development'
status: completed
type: task
priority: normal
tags:
    - ready-for-human
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-24T14:45:59Z
parent: portfolio-h69y
---

## Parent

portfolio-h69y Unit 7: Chat. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Google side the Agent needs to run on a development machine: a project, a Gemini key with prepaid credit, and a Model Armor template. Accounts, billing and payment are the Owner's to set up. Nothing is deployed.

## Acceptance criteria

- [x] Google Cloud project with a billing account and a budget alert
- [x] Gemini API on the paid tier: $5 prepaid, auto-reload off
- [x] Model Armor API on; prompt and response templates in `europe-west1` with prompt injection and jailbreak detection, sensitive data protection and `enableMultiLanguageDetection`; the templates' own logging of messages stays off
- [x] Keys and names only in git-ignored local files; the list of names is in `agent/README.md` once Unit 7.0b creates it

## Blocked by

- None (can start immediately)

## Notes

- Templates `chat-prompt` and `chat-response` in `europe-west1`. Tested: `chat-prompt` catches an attack in English and in German, `chat-response` catches a card number, and both let harmless messages through. Injection and jailbreak detection reports at confidence `HIGH` only.
- `gcloud model-armor templates create` has no flag for multi-language detection, so the templates were created through the REST API.
- Model Armor needs a Google sign-in (application default credentials) with rights on the project; the Gemini key does not cover it.

## Summary of Changes

- Google Cloud project with billing, a budget alert, and the Gemini API on prepaid credit without auto-reload, set up by the Owner.
- Model Armor on, with the templates `chat-prompt` and `chat-response` in `europe-west1`. Six test messages gave the expected result with the local sign-in.
- `agent/README.md` lists the project and template names; the values are in the git-ignored `agent/.env`.
