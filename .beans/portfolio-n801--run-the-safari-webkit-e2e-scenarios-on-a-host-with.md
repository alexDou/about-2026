---
# portfolio-n801
title: Run the Safari (WebKit) E2E scenarios on a host with WebKit
status: todo
type: task
created_at: 2026-11-29T14:46:31Z
updated_at: 2026-11-29T14:46:31Z
parent: portfolio-349l
---

The two `Safari (WebKit)` scenarios in `frontend/e2e/features/what-i-do.feature` skip on hosts that cannot start WebKit (portfolio-ii5o). Run them where WebKit works (`pnpm exec playwright install --with-deps webkit`, `REQUIRE_WEBKIT=1 pnpm --dir frontend e2e`) and fix what they find.

- [ ] Both Safari (WebKit) scenarios run and pass
- [ ] `scripts/verify.sh` GREEN
