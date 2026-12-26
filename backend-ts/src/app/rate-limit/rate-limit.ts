// The rate limit of an area: one Durable Object counts per client IP address, one for the site.

import { createHash } from "node:crypto";
import { CLIENT_IP_HEADER, LIMIT } from "./config";
import type { TRateLimit, TRateLimitSettings } from "./types";

export function createRateLimit({ area, limits, take, now }: TRateLimitSettings): TRateLimit {
  return {
    findReached: async (request) => {
      const time = now().getTime();
      const visitor = `${area}:${LIMIT.visitor}:${hashedAddress(request)}`;
      // First, so that one address over its limit does not use up the site's.
      if (!(await take(visitor, time, limits.visitor))) {
        return LIMIT.visitor;
      }
      if (!(await take(`${area}:${LIMIT.site}`, time, limits.site))) {
        return LIMIT.site;
      }
      return null;
    },
  };
}

/** Requests without an address share one hash, and so one limit. Cloudflare always sends one. */
function hashedAddress(request: Request): string {
  return createHash("sha256")
    .update(request.headers.get(CLIENT_IP_HEADER) ?? "")
    .digest("hex");
}
