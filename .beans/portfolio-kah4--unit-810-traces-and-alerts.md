---
# portfolio-kah4
title: 'Unit 8.10: Traces and alerts'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T15:37:54Z
parent: portfolio-a028
blocked_by:
    - portfolio-l018
    - portfolio-0rl1
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The Owner learns about a problem by email, at both mailboxes. All of it in Terraform.

## Acceptance criteria

- [ ] OpenTelemetry traces from the Agent to Cloud Trace: search, Gemini and Model Armor as separate steps, no message text
- [ ] Uptime checks of the site and `/api/health` from several regions, every 5 minutes
- [ ] The Worker records in Google's log that it cannot reach the Agent; that raises the alert. A chat that was switched off raises none
- [ ] An error in the Agent: at most one email an hour
- [ ] A spike: more than 40 chat messages within an hour, or answers slower than 20 seconds several times in a row
- [ ] A failed Vault sync and a failed deploy. Make one sync fail: its entry is in the log `knowledge-sync`, and the live Knowledge stays as it was
- [ ] Google spending over $5 a month
- [ ] Each alert set off once and its email received
- [ ] scripts/verify.sh GREEN

## Notes from portfolio-vu20

- ADK records the exception of a failed run in three spans, with its text in the `exception` event (message and stack trace) and in the status description. That text can hold what the Visitor wrote: drop both before the spans are exported, with a test.
- `roles/cloudtrace.agent`, which the Agent has, covers the telemetry API as well.

## Notes from portfolio-0rl1

- A failed Knowledge sync writes to the log `knowledge-sync` with severity ERROR (`jsonPayload.message`, `jsonPayload.run`: the address of the run). The alert filters on `logName="projects/<project>/logs/knowledge-sync" AND severity>=ERROR`.
- A run whose sign-in to Google fails cannot write it: only GitHub reports that one.
