---
# portfolio-dzbr
title: Link to the Skills page in the RESTful APIs Takeover
status: todo
type: task
tags:
    - ready-for-human
created_at: 2026-11-28T16:29:31Z
updated_at: 2026-11-28T16:29:31Z
parent: portfolio-vqi0
---

## Parent

portfolio-vqi0 (Refactoring). Raised while approving the Takeover texts (portfolio-n5js); not part of Unit 5.

## What to build

The RESTful APIs Takeover says "in any language and framework listed in my Skills". Make "Skills" a link to the Skills page.

The Takeover messages are plain text today (the 5.2 contract has no rich text). A link needs the message to carry a tag that the card renders, so this changes the contract, the message file and the card that shows a Takeover.

## Acceptance criteria

- [ ] The contract allows a link inside a Takeover text, locked by a test
- [ ] "Skills" in the RESTful APIs description links to the Skills page and navigates in the app
- [ ] Takeovers without a link are unchanged
- [ ] `scripts/verify.sh` GREEN
