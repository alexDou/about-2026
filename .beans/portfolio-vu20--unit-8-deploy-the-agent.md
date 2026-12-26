---
# portfolio-vu20
title: 'Unit 8.6: Google Cloud in Terraform, with the Agent'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-26T08:58:51Z
parent: portfolio-a028
blocked_by:
    - portfolio-xmrt
    - portfolio-twpf
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The production project on Google Cloud in `europe-west1`, in Terraform, with the Agent on it. The Owner sets up the project, its billing and the Gemini credit.

## Acceptance criteria

- [ ] A project of its own for production; Terraform's state in a private bucket
- [ ] The Agent's container image, and a Cloud Run service reachable only by the Worker's service account; no minimum instances, at most 2
- [ ] The Agent's own service account: read the bucket, read its own secrets, call Model Armor, write logs and traces, nothing else
- [ ] The two Model Armor templates as in development; their own logging of messages stays off
- [ ] Private bucket for the Knowledge file
- [ ] Log bucket in `europe-west1` with 30 days' retention; the Conversation records go there and not to the default bucket; a saved search for reading them
- [ ] Neither Cloud Run's request logs nor ADK's traces hold message text
- [ ] Empty secrets and their readers in Terraform, values never in its state; a guided script with which the Owner puts the values in (ADR 0009)
- [ ] Sign-in without a stored key for this repository's `main` and for the Vault repository, each with only the rights it needs
- [ ] The Worker's sign-in to the Agent as decided by portfolio-twpf, built in `backend-ts/` (the `fetch` that `src/entry.ts` hands to `createAgent`)
- [ ] Time to the first answer after an idle period measured
- [ ] scripts/verify.sh GREEN

## Moved to beans of their own

The Vault sync (portfolio-0rl1), traces (portfolio-kah4) and the off switch (portfolio-i66k).

## Notes from Unit 7

- The log records are lines of JSON on standard output with `"log": "chat"`: select them by that field.
- The first message after a start waits 1 to 5 s for the connection to Model Armor, on a development machine: count it in the time to the first answer.
- Set `AGENT_URL` (no path) on the Worker, and its `federated_credentials` binding with `service_account` and `target_url` (settings in portfolio-twpf; no stored key). The Worker must be deployed once before Google can trust its ID. Without a sign-in Cloud Run turns it away and the chat answers 503.
- Opening the Panel sends the Agent `GET /chat`, which answers 405: that is the wake-up, not a fault.
