---
# portfolio-cona
title: 'About Hobbies: drop Science, trim History and travel and Technologies'
status: completed
type: task
priority: normal
created_at: 2026-12-10T09:33:32Z
updated_at: 2026-12-10T09:35:56Z
parent: portfolio-vqi0
---

Owner's edits to the Hobbies on the About Panel.

- Remove the Science Hobby. Four Hobbies remain, in order: Technologies, History and travel, Sport, Art (renumbered 1–4).
- History and travel text: "I visit places and learn from cultural exchange. Sometimes the neighbourhood next door is as interesting as a famous place in another country."
- Technologies text: drop the Oxc mention (no longer fresh): "These days mostly AI; however, I keep experimenting with fresh tools, libraries and projects, like Octane on this very site."

## Checklist

- [x] Tests updated first (content and page tests expect four Hobbies), red
- [x] Messages and `ABOUT_HOBBY_NUMBERS` updated, green
- [x] `scripts/verify.sh` GREEN
- [x] About E2E passes


## Summary of Changes

- `about.json`: Science removed; Hobbies renumbered 1–4 (Technologies, History and travel, Sport, Art); History and travel text shortened to start at the visits; Technologies text names Octane only.
- `config.ts`: `ABOUT_HOBBY_NUMBERS` is `[1, 2, 3, 4]`.
- Tests: content and page tests expect the four Hobbies; new content checks that Technologies names Octane without Oxc and that History and travel opens with the visits.
- `scripts/verify.sh` GREEN; E2E 138 passed, 2 skipped (not About).
