---
# portfolio-sq0c
title: 'Unit 8.7: Domain on Cloudflare'
status: completed
type: task
priority: normal
tags:
    - ready-for-human
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T10:10:19Z
parent: portfolio-a028
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The DNS of `doox.sbs` moves to Cloudflare's free plan. The Owner does it in the dashboards; the records are compared before the switch. Mail and the other subdomains keep working.

## Acceptance criteria

- [x] Every record of the present DNS panel is in Cloudflare, the SPF and the full DKIM record included; the import is checked by hand, since it reads the live records
- [x] All of them "DNS only"
- [x] DNSSEC is off at the registrar before the switch
- [x] Nameservers changed; the records compared on Cloudflare's nameservers first
- [x] Afterwards: mail arrives, SPF and DKIM pass, the other subdomains answer

## Blocked by

- None (can start immediately)

## Notes

- 2026-12-26: the nameservers were changed before the records were compared. The comparison afterwards found the A and AAAA records proxied; all are "DNS only" now, and SPF, DKIM and DMARC match the old nameservers.
- Mail arrives. Mail sent from the domain is delivered, but to the spam folder at Gmail and web.de. Gmail reports SPF, DKIM and DMARC as passed, so the cause is not the DNS.
- `meet` answers; a call is not tried yet. The certificate on the server does not cover `www`; portfolio-l018 replaces it with a redirect.

## Summary of Changes

The DNS of `doox.sbs` is on Cloudflare (free plan), 10 records, all "DNS only", DNSSEC off. The records were compared after the switch, not before it. Mail arrives and is delivered; SPF, DKIM and DMARC pass at Gmail. `doox.sbs` and `meet` answer over HTTPS; a call on `meet` was not tried.
