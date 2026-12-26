---
# portfolio-vu20
title: 'Unit 8.6: Google Cloud in Terraform, with the Agent'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-26T14:34:20Z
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

- [x] Production in `my-portfolio-518714`, shared with development; Terraform's state in a private bucket
- [x] The Agent's container image, and a Cloud Run service reachable only by the Worker's service account; no minimum instances, at most 2
- [x] The Agent's own service account: read the bucket, read its own secrets, call Model Armor, write logs and traces, nothing else
- [x] The two Model Armor templates as in development; their own logging of messages stays off
- [x] Private bucket for the Knowledge file
- [x] Log bucket in `europe-west1` with 30 days' retention; the Conversation records go there and not to the default bucket; a saved search for reading them
- [x] Neither Cloud Run's request logs nor ADK's traces hold message text
- [x] Empty secrets and their readers in Terraform, values never in its state; a guided script with which the Owner puts the values in (ADR 0009)
- [x] Sign-in without a stored key for this repository's `main` and for the Vault repository, each with only the rights it needs
- [x] The Worker's sign-in to the Agent as decided by portfolio-twpf, built in `backend-ts/` (the `fetch` that `src/entry.ts` hands to `createAgent`)
- [x] Time to the first answer after an idle period measured
- [x] scripts/verify.sh GREEN

## Moved to beans of their own

The Vault sync (portfolio-0rl1), traces (portfolio-kah4) and the off switch (portfolio-i66k).

## Notes from Unit 7

- The log records are lines of JSON on standard output with `"log": "chat"`: select them by that field.
- The first message after a start waits 1 to 5 s for the connection to Model Armor, on a development machine: count it in the time to the first answer.
- Set `AGENT_URL` (no path) on the Worker, and its `federated_credentials` binding with `service_account` and `target_url` (settings in portfolio-twpf; no stored key). The Worker must be deployed once before Google can trust its ID. Without a sign-in Cloud Run turns it away and the chat answers 503.
- Opening the Panel sends the Agent `GET /chat`, which answers 405: that is the wake-up, not a fault.

## Decisions and findings

- Production is `my-portfolio-518714`, the project development uses too. The two Model Armor templates in it are imported.
- Terraform in `infra/google/`, with its own tests on a mocked Google. They are not in `scripts/verify.sh`: Terraform would then have to be installed wherever the gate runs.
- The Knowledge bucket is mounted read-only where the Agent already looks for its files, so the Agent needs no storage client.
- The Worker signs in through the binding `AGENT`. Without it, it calls only `127.0.0.1`; any other address is refused before a request leaves.
- `roles/run.developer` can also call the Agent and open a shell in it, so the pipeline has a role of its own without those rights. Its check of a new revision needs the right to call the Agent: portfolio-8s3a.
- ADK writes message text into its trace spans unless told otherwise: switched off in `run_agent`. It still records the exception of a failed run with its text: portfolio-kah4.
- The binding is not in `wrangler.jsonc` yet: its values exist only after the first deploy (portfolio-8s3a).

## Container, measured locally (2026-12-26)

With 1 CPU, 1 GB, a read-only file system, user `nobody` and the Knowledge mounted read-only: 257 MB image, first response 1.1 s after the start (3 runs), 95 MB of memory, no text of a message in its log. No keys were set, so no answer was given. The time on Cloud Run is still to be measured.

## Live in production (2026-12-26)

- Applied; a new plan shows no changes.
- An unsigned call gets 403. The caller right is held by the Worker's account only; the project's owner can call as well, through the owner role.
- Answers come from the Knowledge in 2 to 4 s while an instance runs; a prompt attack is withdrawn.
- The records land in `conversations` and not in `_Default`. The rules took about three minutes to work: three test records from before that are in `_Default` until they expire.
- The request log holds address, status and sizes, no text.
- Not tried yet: the sign-in of GitHub (portfolio-8s3a, portfolio-0rl1) and of the Worker (after its first deploy, portfolio-8s3a).

## First answer after an idle period (2026-12-26)

6.3 s, measured once, 17 minutes after the last call, from the Owner's machine and without the Worker. 10 s are accepted. The log shows that a new instance was started for it, ready after 3 s. The next question took 3.6 s. Opening the Panel already wakes the Agent, so a Visitor usually waits less.

## Summary of Changes

The production project in Terraform (`infra/google/`), applied, with the Agent on Cloud Run and its image (`agent/Dockerfile`). Only the Worker's account may call the Agent, and the Worker signs in through the binding `AGENT`; without it, it calls only an Agent on its own machine. Conversation records go to a log bucket of their own for 30 days, and trace spans hold no message text. The secrets are in Secret Manager, put in with `put-secrets.sh`. Left for portfolio-8s3a: the first live sign-in of the Worker and of the pipeline.
