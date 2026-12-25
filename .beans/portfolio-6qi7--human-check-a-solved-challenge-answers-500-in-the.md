---
# portfolio-6qi7
title: 'Human check: a solved challenge answers 500 in the Worker'
status: completed
type: bug
priority: high
tags:
    - ready-for-agent
created_at: 2026-12-25T08:38:05Z
updated_at: 2026-12-25T08:47:51Z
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

- [x] A solved challenge passes in `pywrangler dev`, for `POST /api/contact` and `POST /api/chat`; a wrong, forged, expired or malformed one gets 400
- [x] `app/` does not import the runtime: the derivation is passed in, and the tests use `hashlib`
- [x] A payload that fails before the derivation derives nothing
- [x] scripts/verify.sh GREEN

## Tried (2026-12-25)

A probe Worker in the local runtime: `deriveBits` gives the same key as CPython's `hashlib` (2,000 iterations), a payload solved by the library passes, a wrong counter and an empty payload do not. A request took 6 to 17 ms in all; the CPU time on Cloudflare is measured in Unit 8.

## Results (2026-12-25)

The Worker in the local runtime, both routes: a solved challenge passes (12 to 18 ms for the whole request); a wrong, tampered, forged, expired or malformed one gets 400.

Behind the human check, a Contact request then answers 502 in the local runtime: `TypeError: Result should have type "object" not "function"`, when Pyodide takes the result of `send` from the simulated `send_email` binding. Not part of this bug. Whether the real binding does the same is not known.

## Summary of Changes

- `entry.py`: `pbkdf2` on Web Crypto. `AltchaHumanCheck` gets it as a parameter, asks the library what to derive, derives, and asks for the verdict. `verify` is `async`.
- Tests: the human check without `hashlib.pbkdf2_hmac`, no derivation for a payload that fails before it, one shared mock of the human check.
- `.claude/rules/backend.md`: what needs OpenSSL goes through Web Crypto.
