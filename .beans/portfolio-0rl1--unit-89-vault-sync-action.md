---
# portfolio-0rl1
title: 'Unit 8.9: Vault sync action'
status: completed
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T15:37:54Z
parent: portfolio-a028
blocked_by:
    - portfolio-vu20
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

A GitHub Action in the Vault repository that runs the Knowledge sync and publishes the file to the bucket.

## Acceptance criteria

- [x] Runs on every push to the Vault; signs in to Google without a stored key
- [x] Also runs when Panel content or `agent/src/app/knowledge/sync/policy.md` changes on `main`
- [x] The store of Unit 7.2 writes to the bucket; a failed sync leaves the live Knowledge untouched
- [x] No Vault text in the Action's log
- [x] A failed run is reported (8.10): the workflow writes the entry; seeing it happen is part of portfolio-kah4

## Notes from portfolio-vu20

- Only `main` of the Vault repository can sign in as `vault-sync` (`infra/google/sign_in.tf`). A change of Panel content or `policy.md` on `main` of this repository either starts the sync over there, or needs a sign-in of its own.
- The bucket is `<project>-knowledge`; the Agent mounts it and reads `current.json` at its root, as in `agent/.knowledge/`.

## Decisions

- The Action lives in the Vault repository and runs on a push to its `main`, every 3 hours and by hand. The scheduled run picks up changes of Panel content and `policy.md` from the public `main` of this repository, so nothing here needs access to the Vault.
- `--store gs://<bucket>` publishes to the bucket: file first, then the pointer.
- A failed run leaves one entry in Google's log (`knowledge-sync`, ERROR) without page names; 8.10 turns it into an email.

## Going live, in this order

The workflow takes the code from `main` on GitHub: an older `--store` would read `gs://...` as a folder and publish nothing, with a green run.

- [x] Commit and push here
- [x] `terraform apply` (the right to write logs for `vault-sync`)
- [x] Commit and push the workflow in the Vault
- [x] The first run is green and the pointer in the bucket names the new file
- [x] Moved to portfolio-kah4: a failed run leaves its entry in the log `knowledge-sync` and the live file as it was

## First run (2026-12-26)

The push of the workflow published `knowledge-20261226T151319-a6751c4c8418.sqlite` within 35 seconds. It validates, holds the newest commit of the Vault, and the two versions before it are kept. A second run, started by hand, found nothing to check or embed and left the live file as it was. Not seen yet: a run started by the schedule, and the log entry of a failed one (portfolio-kah4).

## Summary of Changes

- `agent/`: `BucketStore` publishes to the bucket, file first, then the pointer, which is not moved when another sync moved it in the meantime. `--store` takes `gs://<bucket>`. Error messages no longer repeat text of a page.
- `infra/google/`: `vault-sync` may write logs, for the report of a failed run.
- The Vault: `.github/workflows/knowledge-sync.yml`, on a push, every 3 hours and by hand.
