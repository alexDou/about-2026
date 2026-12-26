import { z } from "zod";

/** An ALTCHA v2 challenge as both `/challenge` routes answer it, signed with `ALTCHA_HMAC_KEY`. */
export const challengeSchema = z.object({
  // Loose: the signature covers every parameter, so none may be dropped before it is checked.
  parameters: z.looseObject({
    algorithm: z.string(),
    cost: z.number(),
    keyLength: z.number(),
    keyPrefix: z.string(),
    nonce: z.string(),
    salt: z.string(),
    /** Unix time in seconds after which the challenge is refused. */
    expiresAt: z.number(),
  }),
  signature: z.string(),
});

/** What the widget sends back, once decoded: the challenge as it was handed out, and its solution. */
export const payloadSchema = z.object({
  challenge: challengeSchema,
  solution: z.object({ counter: z.number(), derivedKey: z.string() }),
});
