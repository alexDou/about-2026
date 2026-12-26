# Portfolio API

A TypeScript Worker on Cloudflare with no web framework (ADR 0010). `src/entry.ts` is the Worker's entry; `src/app/` holds the route table and one folder per area.

```sh
pnpm install
pnpm dev     # http://127.0.0.1:8787
pnpm check   # typecheck, lint, format, tests
```

The frontend dev server proxies `/api` to this port. The Python Worker in `backend/` uses the same one, so run one of the two at a time.

## Environment

In development the Worker reads its secrets from `backend-ts/.env` (git-ignored); deployed, they are Worker secrets (Unit 8). `AGENT_URL`, the Agent's address without a path, is no secret: `wrangler.jsonc` holds the one for development. Never commit secret values or mail addresses.

| Secret                | What it is                                                                            | Where it comes from                          |
| --------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------- |
| `MAIL_FROM`           | Sender address of Contact request emails, on the Owner's domain                       | The Owner's domain on Cloudflare (Unit 8)    |
| `MAIL_TO`             | The Owner's mailbox, verified as a destination                                        | The Owner                                    |
| `ALTCHA_HMAC_KEY`     | Secret that signs and checks the human-check challenges                               | Generate it yourself: `openssl rand -hex 32` |
| `CHAT_STATE_HMAC_KEY` | Secret that checks the signed state of a Conversation; the same value in `agent/.env` | Generate it yourself: `openssl rand -hex 32` |

They are the same as the Python Worker's, so its file can be copied: `cp backend/.env backend-ts/.env`.

Deployed, the Worker signs in to the Agent through the `federated_credentials` binding `AGENT`, without a stored key (ADR 0009); its settings come from `infra/google/`. Without the binding it calls only an Agent on `127.0.0.1`, as in development. With any other `AGENT_URL` the chat is then unavailable.
