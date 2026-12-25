# The Agent runs on paid Gemini with prepaid credit

The Agent's model is paid, from prepaid Gemini credit without auto-reload, starting at $5. This is the one exception to ADR 0006's rule that the site is never billed. Google's terms allow only paid services for an app offered to users in the EEA, Switzerland or the UK, and the paid tier does not use Visitors' messages to improve Google's products. When the credit runs out, requests fail, the chat shows as unavailable, and the rest of the site keeps working.

## Considered Options

- The free Gemini tier: not allowed for Visitors in the EEA, Switzerland or the UK.
- Auto-reload with a monthly cap: no manual top-up, but a flood could keep buying credit up to the cap.
- No live model: no running cost, and no Agent.

## Consequences

- The credit is not an exact stop: Google's billing lags by about 10 minutes, so a small overrun is possible. Credit expires after 12 months.
- The rate limits on `/api/chat` (decided in Unit 7, built in Unit 8) decide how long the credit lasts under a flood: at most 100 messages a day site-wide.
- Cloud Run, Model Armor, Cloud Logging and the bucket sit on a Google Cloud billing account. Their use stays inside the free allowances, or at a fraction of a cent for the European bucket, but unlike Cloudflare's free plan nothing there stops at the allowance. The limits above and a budget alert cover that.
- Google Cloud's Agent Gateway is not used. For an Agent on Cloud Run it needs a load balancer with a fixed monthly price, and the Worker is already the only way in. Model Armor is called from the Agent itself.
