import type { z } from "zod";
import type { challengeSchema } from "./schema";

export type TChallenge = z.infer<typeof challengeSchema>;

/** Tells Visitors from bots with a proof of work the browser solves. */
export type THumanCheck = {
  readonly createChallenge: () => Promise<TChallenge>;
  /** Whether `payload` is a challenge signed by us, unexpired and solved. */
  readonly verify: (payload: string) => Promise<boolean>;
};

export type THumanCheckSettings = { readonly hmacKey: string; readonly now: () => Date };
