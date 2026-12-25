---
# portfolio-84mu
title: 'Agent tests: keep the temp files of failed tests only'
status: completed
type: task
priority: normal
created_at: 2026-12-25T08:38:05Z
updated_at: 2026-12-25T08:38:33Z
parent: portfolio-fg5a
---

## What to build

A run of the tests in `agent/` leaves 964 MB in `/tmp`, and pytest keeps the last three runs. Three runs fill a 3.8 GB `/tmp`, and the gate then fails with "database or disk is full".

- [x] `tmp_path_retention_policy = "failed"` in `agent/pyproject.toml`: the folder of a passed test is deleted at once, the one of a failed test stays
- [x] scripts/verify.sh GREEN

## Results (2026-12-25)

| Policy | Peak | Left | Time |
| --- | --- | --- | --- |
| `all` (default) | 964 MB | 964 MB | 8.5 s |
| `failed` | 10 MB | 1 MB | 8.8 s |

## Summary of Changes

- One setting in `agent/pyproject.toml`. `backend/` needs none: its tests write no files.
