---
# portfolio-6qi7
title: 'Human check: a solved challenge answers 500 in the Worker'
status: todo
type: bug
priority: high
tags:
    - ready-for-agent
created_at: 2026-12-25T08:38:05Z
updated_at: 2026-12-25T08:38:05Z
parent: portfolio-a028
blocking:
    - portfolio-xmrt
---

## What is wrong

In the Workers runtime every solved challenge answers 500, in Contact and in Chat (since portfolio-m1de): `AttributeError: module 'hashlib' has no attribute 'pbkdf2_hmac'`. Python has that function only when it is built with OpenSSL, and Pyodide is not. The tests run in CPython, which has it.

## What to build

The key is derived with the runtime's Web Crypto (`crypto.subtle.deriveBits`), called from Python in `entry.py` as `sign` is, and handed to `altcha.verify_solution` through its `derive_key` parameter. The challenge and the widget stay as they are.

`deriveBits` is asynchronous and `derive_key` is not, so `HumanCheck.verify` becomes `async`: ask the library once for the parameters, derive, then verify with the result.

## Acceptance criteria

- [ ] A solved challenge passes in `pywrangler dev`, for `POST /api/contact` and `POST /api/chat`; a wrong, forged, expired or malformed one gets 400
- [ ] `app/` does not import the runtime: the derivation is passed in, and the tests use `hashlib`
- [ ] A payload that fails before the derivation derives nothing
- [ ] scripts/verify.sh GREEN

## Tried (2026-12-25)

A probe Worker in the local runtime: `deriveBits` gives the same key as CPython's `hashlib` (2,000 iterations), a payload solved by the library passes, a wrong counter and an empty payload do not. A request took 6 to 17 ms in all; the CPU time on Cloudflare is measured in Unit 8.
