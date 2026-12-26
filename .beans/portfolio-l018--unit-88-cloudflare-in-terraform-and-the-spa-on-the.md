---
# portfolio-l018
title: 'Unit 8.8: Cloudflare in Terraform and the SPA on the Worker'
status: todo
type: task
priority: normal
tags:
    - ready-for-agent
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T13:29:29Z
parent: portfolio-a028
blocked_by:
    - portfolio-twpf
    - portfolio-sq0c
    - portfolio-vu20
    - portfolio-i66k
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

What the site needs on Cloudflare beside the Worker's code, in Terraform, and the SPA as the Worker's static assets.

## Acceptance criteria

- [ ] DNS records, the Email Sending subdomain, both destination mailboxes and the WAF rule in Terraform; the existing records imported, not recreated; the mailbox addresses are not in the repository
- [ ] The site on `doox.sbs`, `www` redirects to it; the default page on the server is no longer reached
- [ ] The Worker serves the SPA: deep links work, `/api/*` reaches the route table, assets do not start the Worker
- [ ] `X-Robots-Tag: noindex, nofollow` on every page
- [ ] The WAF rule limits `/api/*` per IP address over 10 seconds, high enough for a normal visit
- [ ] The sending subdomain's own records leave the domain's MX, SPF, DKIM and DMARC as they are
- [ ] scripts/verify.sh GREEN
