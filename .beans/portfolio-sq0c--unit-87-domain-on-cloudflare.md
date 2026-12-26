---
# portfolio-sq0c
title: 'Unit 8.7: Domain on Cloudflare'
status: todo
type: task
tags:
    - ready-for-human
created_at: 2026-12-26T07:07:01Z
updated_at: 2026-12-26T07:07:01Z
parent: portfolio-a028
---

## Parent

portfolio-a028 Unit 8: Deploy. Design: the Unit 8 section of `docs_src/specs/units.md`. Vocabulary: `CONTEXT.md`. ADRs 0005, 0006, 0008 and 0009.

## What to build

The DNS of `doox.sbs` moves to Cloudflare's free plan. The Owner does it in the dashboards; the records are compared before the switch. Mail and the other subdomains keep working.

## Acceptance criteria

- [ ] Every record of the present DNS panel is in Cloudflare, the SPF and the full DKIM record included; the import is checked by hand, since it reads the live records
- [ ] All of them "DNS only"
- [ ] DNSSEC is off at the registrar before the switch
- [ ] Nameservers changed; the records compared on Cloudflare's nameservers first
- [ ] Afterwards: mail arrives, SPF and DKIM pass, the other subdomains answer

## Blocked by

- None (can start immediately)
