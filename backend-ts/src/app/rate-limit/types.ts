import type { LIMIT } from "./config";

export type TLimit = (typeof LIMIT)[keyof typeof LIMIT];

/** At most `max` requests within any `windowMs` milliseconds. */
export type TWindow = { readonly max: number; readonly windowMs: number };

/**
 * Counts a request at `now` (Unix milliseconds) in the object called `name`, or returns false when
 * its window is full.
 */
export type TTakeRequest = (name: string, now: number, window: TWindow) => Promise<boolean>;

/** Refuses floods. */
export type TRateLimit = {
  /**
   * The limit this request is over, or null: then both count it. One over the site's limit still
   * counts for the Visitor.
   */
  readonly findReached: (request: Request) => Promise<TLimit | null>;
};

export type TRateLimitSettings = {
  /** Keeps the counts of one area apart from another's. */
  readonly area: string;
  readonly limits: Readonly<Record<TLimit, TWindow>>;
  readonly take: TTakeRequest;
  readonly now: () => Date;
};
