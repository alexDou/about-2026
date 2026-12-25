---
# portfolio-vu20
title: 'Unit 8: Deploy the Agent'
status: draft
type: task
priority: normal
created_at: 2026-12-24T12:29:09Z
updated_at: 2026-12-25T08:16:57Z
parent: portfolio-a028
blocked_by:
    - portfolio-xmrt
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 7 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0006, 0007 and 0008.

## What to build

The Agent on Google Cloud in `europe-west1`, all of it in Terraform. To be refined when Unit 8 is designed.

## Acceptance criteria

- [ ] Cloud Run service, reachable only by the Worker's service account; no minimum instances, a low maximum
- [ ] The Agent's own service account: read the bucket, call Model Armor, write logs, nothing else
- [ ] Private bucket for the Knowledge files; the store of Unit 7.2 writes to it
- [ ] GitHub Action in the Vault repository: runs the sync on every push, signs in to Google without a stored key; also run when Panel content changes on `main`
- [ ] Log bucket in `europe-west1` with 30 days' retention; the Conversation records go there and not to the default bucket; a saved search for reading them
- [ ] Confirm that neither Cloud Run's request logs nor ADK's traces hold message text
- [ ] OpenTelemetry traces to Cloud Trace
- [ ] A tested way to switch the Agent off in one step
- [ ] Time to the first answer after an idle period measured

## Blocked by

- portfolio-xmrt Unit 7.N: Chat E2E and Definition of Done

## Notes from 7.4

- The answer policy is part of the Knowledge file: the sync must also run when `agent/src/app/knowledge/sync/policy.md` changes on main.
- The log records are lines of JSON on standard output with `"log": "chat"`: select them by that field.

- The first message after a start waits 1 to 5 s for the connection to Model Armor, on a development machine: count it in the time to the first answer.

## Notes from 7.6

- Set `AGENT_URL` (no path) and the secret `AGENT_SERVICE_ACCOUNT_KEY` on the Worker. Without the key it sends no token and Cloud Run turns it away: the chat answers 503.
- Check on the deployed Worker that the Agent does not receive the address of the Visitor: the Worker overwrites `CF-Connecting-IP`, and Cloudflare documents no other header.
- Opening the Panel sends the Agent `GET /chat`, which answers 405: that is the wake-up, not a fault.
