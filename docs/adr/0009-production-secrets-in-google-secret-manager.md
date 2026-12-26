# Production secrets live in Google Secret Manager

Every production secret, the Cloudflare Worker's included, is kept and changed in Google Secret Manager. The deploy pipeline in GitHub Actions signs in to Google with Workload Identity Federation, reads what it needs and passes the Worker its secrets at deploy. The repository is public, and the Owner wants the secrets managed in one place in the cloud: this way GitHub stores no secret at all, not even the Cloudflare token.

## Considered Options

- GitHub Actions secrets: the usual way, but it puts the production secrets in the account that also hosts the public code.
- Worker secrets in Cloudflare and the Agent's in Google, each set by hand: no copy between clouds, but two places to manage, and the key that signs the Conversation state must be the same in both.
- Cloudflare Secrets Store: still in beta, and it does not reach the Agent.

## Consequences

- A changed secret reaches the Worker only with the next deploy.
- The Worker cannot be deployed while Google sign-in is down. What is already live keeps running.
- Secret values never go into Terraform: its state would hold them in plain text. Terraform creates the empty secrets and who may read them; a guided script puts the values in.
- The Worker signs in to the Agent without a stored key, through a `federated_credentials` binding (measured on the free plan in Unit 8, bean portfolio-twpf). Cloudflare holds the credential and the Worker never sees it. The binding is in beta since 2026-12-16; if it goes away, the fallback is a service account key, replaced once a year.
- Google trusts the Worker by its ID, which Cloudflare gives at the first deploy. A Worker that is deleted and created again has a new ID and must be allowed again.
