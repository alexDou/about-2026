---
paths: ["backend-ts/**/*.{ts,json,jsonc}"]
---
# API: a TypeScript Worker on Cloudflare

No web framework (ADR 0010). It must fit in the free plan's 10 ms of CPU per request: a dependency or a loop on a request's path needs a reason.

## Code

- Functional: no classes (but a Durable Object, which has to be one), no module state that a request changes. What a module needs from outside comes in as an argument (`createMailer({ binding, from, to })`).
- `src/entry.ts` is the only module that reads the Worker's environment. It builds the dependencies per request and calls `dispatch()`.
- Every route is a row in `ROUTES` (`src/app/routes.ts`). A handler is `(request, dependencies) => Response`. An area declares the dependencies its handlers need in its own `types.ts`, and `routes.ts` combines them; the areas never import `routes.ts`.
- Everything from outside (a body, a payload, a decoded state) is `unknown` until a zod schema has read it. Types are inferred from the schemas, never written twice, and never asserted with `as`.
- Constants live in the area's `config.ts` as `as const` objects; types in `types.ts`, `type` with a `T` prefix. `@/` is `src/`; inside an area imports are relative.
- Every `if`, `else` and loop has curly braces, one-liners too.
- Errors: `errorResponse(status, detail)` with a static `detail`. Neither a response nor a log holds exception text or what a Visitor wrote.
- An empty secret fails where it is used, with its name in the error, so the routes that do not need it keep working.

## Tests

- They run in the Workers runtime (`@cloudflare/vitest-plugin`, settings from `wrangler.jsonc`), in the chunk's `_specs_/`.
- Handlers are tested through `dispatch()` with `mockDependencies()` (`src/app/_specs_/mocks.ts`), the entry through its default export.
- `compatibility_date` cannot be newer than the runtime the installed plugin brings; upgrade the plugin and wrangler together.

## Local secrets

wrangler reads `backend-ts/.env` (git-ignored). The names are in `backend-ts/README.md`; never commit values.
