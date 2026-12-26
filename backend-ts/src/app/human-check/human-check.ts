// The human check: an ALTCHA v2 proof of work, self-hosted (no third party, no cookies). The Worker
// hands out a signed challenge, the widget solves it in the browser and sends the payload with the
// Contact request or with a Conversation's first message.

import { createChallenge, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { parseJson } from "@/app/http";
import { ALGORITHM, CHALLENGE_LIFETIME_SECONDS, COST, KEY_PREFIX } from "./config";
import { challengeSchema, payloadSchema } from "./schema";
import type { THumanCheck, THumanCheckSettings } from "./types";

export function createHumanCheck({ hmacKey, now, useNonce }: THumanCheckSettings): THumanCheck {
  /** Checked where it is used: a missing secret must not take down the routes that need none. */
  function secret(): string {
    if (!hmacKey) {
      throw new Error("ALTCHA_HMAC_KEY is not set");
    }
    return hmacKey;
  }

  return {
    createChallenge: async () => {
      const challenge = await createChallenge({
        algorithm: ALGORITHM,
        cost: COST,
        keyPrefix: KEY_PREFIX,
        deriveKey,
        expiresAt: Math.floor(now().getTime() / 1000) + CHALLENGE_LIFETIME_SECONDS,
        hmacSignatureSecret: secret(),
      });
      return challengeSchema.parse(challenge);
    },

    verify: async (payload) => {
      const hmacSignatureSecret = secret();
      const { data } = payloadSchema.safeParse(parseJson(decode(payload)));
      if (!data) {
        return false;
      }
      const { verified } = await verifySolution({ ...data, deriveKey, hmacSignatureSecret });
      if (!verified) {
        return false;
      }
      // The signature covers the nonce, so a changed one does not get this far.
      const { nonce, expiresAt } = data.challenge.parameters;
      return useNonce(nonce, expiresAt);
    },
  };
}

/** What is not base64 decodes to something that is not a payload. */
function decode(payload: string): string {
  return Buffer.from(payload, "base64").toString("utf8");
}

export async function challengeResponse(humanCheck: THumanCheck): Promise<Response> {
  // One challenge per request: it must never be served twice from a cache.
  return Response.json(await humanCheck.createChallenge(), {
    headers: { "cache-control": "no-store" },
  });
}
