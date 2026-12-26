---
# portfolio-0rl1
title: 'Unit 8.9: Vault sync action'
status: in-progress
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T15:04:05Z
parent: portfolio-a028
blocked_by:
    - portfolio-vu20
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

A GitHub Action in the Vault repository that runs the Knowledge sync and publishes the file to the bucket.

## Acceptance criteria

- [ ] Runs on every push to the Vault; signs in to Google without a stored key
- [ ] Also runs when Panel content or `agent/src/app/knowledge/sync/policy.md` changes on `main`
- [ ] The store of Unit 7.2 writes to the bucket; a failed sync leaves the live Knowledge untouched
- [ ] No Vault text in the Action's log
- [ ] A failed run is reported (8.10)

## Notes from portfolio-vu20

- Only `main` of the Vault repository can sign in as `vault-sync` (`infra/google/sign_in.tf`). A change of Panel content or `policy.md` on `main` of this repository either starts the sync over there, or needs a sign-in of its own.
- The bucket is `<project>-knowledge`; the Agent mounts it and reads `current.json` at its root, as in `agent/.knowledge/`.

## Decisions

- The Action lives in the Vault repository and runs on a push to its `main`, every 3 hours and by hand. The scheduled run picks up changes of Panel content and `policy.md` from the public `main` of this repository, so nothing here needs access to the Vault.
- `--store gs://<bucket>` publishes to the bucket: file first, then the pointer.
- A failed run leaves one entry in Google's log (`knowledge-sync`, ERROR) without page names; 8.10 turns it into an email.

## Going live, in this order

The workflow takes the code from `main` on GitHub: an older `--store` would read `gs://...` as a folder and publish nothing, with a green run.

- [ ] Commit and push here
- [ ] `terraform apply` (the right to write logs for `vault-sync`)
- [ ] Commit and push the workflow in the Vault
- [ ] The first run is green and the pointer in the bucket names the new file
- [ ] A failed run leaves its entry in the log `knowledge-sync` and the live file as it was
