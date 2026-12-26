# The API is a TypeScript Worker

The API runs as a TypeScript Worker (`backend-ts/`), not as the Python Worker of ADR 0006. The rest of ADR 0006 stands: Cloudflare's free plan, no web framework, a plain route table, Durable Objects for exact counts, the `send_email` binding, the Agent on Cloud Run.

ADR 0006 named TypeScript as the fallback if Python does not fit in the free plan's 10 ms of CPU per request. Measured on deployed Workers, it does not: 18% of the health checks and every streamed answer went over, up to 294 ms. The same API in TypeScript stayed under 10 ms for nearly every request (bean portfolio-twpf has the numbers).

## Considered Options

- A cheaper human check: measured with a quarter of the iterations, no difference. The time is Python's own.
- Python, with the Agent's stream handed on unread: brings a chat message down to about 7 ms, but not the other routes, and the Worker could no longer end a broken answer with an error event.
- Rust, compiled to WebAssembly: officially supported and fast, but TypeScript already fits, and the frontend's language and tools are shared.
- Bun: Workers run on Cloudflare's own runtime, so Bun could only be a build tool there.
- The paid plan: not an option (ADR 0006).

## Consequences

- An answer cut into many small pieces still goes over 10 ms: 60 pieces took 20 ms. The Agent sends whole sentences, about 8 to an answer, which took 4 ms.
- The Python `backend/` stays in the repository with its tests and its lane in the gate, but it is not deployed. Changes to the API are made in `backend-ts/` only, so the two drift apart from here on.
- The tests run in the Workers runtime itself, the entry included. The gap between CPython and Pyodide that ADR 0006 worked around is gone.
- Durable Object alarms are documented for TypeScript. The limiter still deletes expired counts on each request, as decided; an alarm is possible if it needs one.
