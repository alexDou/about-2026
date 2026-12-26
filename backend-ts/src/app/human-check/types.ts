import type { z } from "zod";
import type { challengeSchema } from "./schema";

export type TChallenge = z.infer<typeof challengeSchema>;

/** Tells Visitors from bots with a proof of work the browser solves. */
export type THumanCheck = {
  readonly createChallenge: () => Promise<TChallenge>;
  /**
   * Whether `payload` is a challenge signed by us, unexpired, solved and not accepted before. Each
   * challenge is accepted once: passing uses it up, for Contact and Chat alike.
   */
  readonly verify: (payload: string) => Promise<boolean>;
};

export type THumanCheckSettings = {
  readonly hmacKey: string;
  readonly now: () => Date;
  /** Whether this is a nonce's first use. Its challenge holds until `expiresAt`, in Unix seconds. */
  readonly useNonce: (nonce: string, expiresAt: number) => Promise<boolean>;
};
