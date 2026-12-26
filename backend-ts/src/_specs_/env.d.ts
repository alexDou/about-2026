// The bindings of `wrangler.jsonc` that the tests read from `cloudflare:workers`.

import type { TEnv } from "@/entry";

declare global {
  namespace Cloudflare {
    // Only an interface can be merged with the one of `@cloudflare/workers-types`.
    // oxlint-disable-next-line typescript/consistent-type-definitions
    interface Env {
      readonly USED_NONCES: TEnv["USED_NONCES"];
      readonly REQUEST_TIMES: TEnv["REQUEST_TIMES"];
    }
  }
}
