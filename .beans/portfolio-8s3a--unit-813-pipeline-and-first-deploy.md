---
# portfolio-8s3a
title: 'Unit 8.13: Pipeline and first deploy'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:02Z
updated_at: 2026-12-26T10:54:40Z
parent: portfolio-a028
blocked_by:
    - portfolio-twpf
    - portfolio-kpue
    - portfolio-xti9
    - portfolio-y8hq
    - portfolio-7x8l
    - portfolio-l018
    - portfolio-0rl1
    - portfolio-kah4
    - portfolio-qzx3
    - portfolio-i66k
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The GitHub Actions pipeline as described under "Pipeline" in the spec, and the first deploy through it.

## Acceptance criteria

- [ ] Every push to `main` runs the gate, the E2E tests, the dependency scan and the secret scan; independent checks run side by side
- [ ] A serious vulnerability with a fix available fails the run; the others are reported
- [ ] Signs in to Google without a stored key; no secret in GitHub; the Worker's secrets come from Secret Manager
- [ ] Only `main` of this repository can deploy; a pull request from a fork reaches neither secrets nor the deploy
- [ ] The new Worker version and the new Agent revision are checked without Visitors before they go live; a version that changes a Durable Object class is checked in the local Workers runtime
- [ ] The check covers a solved human check, with the deployed secrets
- [ ] The Worker and the Agent are deployed only when their own files changed
- [ ] Red at any step: nothing goes live (tried once at each step)
- [ ] One documented command restores an earlier version of each

## Notes from portfolio-vu20

- The pipeline role `agentDeployer` (`infra/google/accounts.tf`) can deploy the Agent but not call it. The check of a revision without traffic needs that right: only the Worker's account has it (`callers` in `agent.tf`).
- The binding `AGENT` goes into the deployed settings of the Worker: `terraform output worker_sign_in` and `agent_url`.
- `terraform fmt -check`, `validate` and `test` in `infra/google/` are not in the gate.
