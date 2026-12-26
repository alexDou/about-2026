// Values of the Contact contract, mirrored by `frontend/src/services/api/config.ts`.

/** The most characters each field may hold, in code points (as zod's `max` counts). */
export const CONTACT_LIMITS = { name: 80, company: 100, position: 120, contact: 200 } as const;

/** The honeypot is read by bots only, so the longest real field is limit enough. */
export const WEBSITE_MAX_LENGTH = CONTACT_LIMITS.contact;

/** What `POST /api/contact` answers. A filled honeypot gets a silent `sent` too. */
export const CONTACT_STATUS = {
  sent: 204,
  invalidFields: 422,
  failedHumanCheck: 400,
  limitReached: 429,
  emailNotSent: 502,
} as const;

const MINUTE_MS = 60_000;

/** The most requests from one IP address and from the whole site, each in a window that moves on. */
export const CONTACT_RATE_LIMITS = {
  visitor: { max: 5, windowMs: 15 * MINUTE_MS },
  site: { max: 100, windowMs: 24 * 60 * MINUTE_MS },
} as const;

/** What was wrong with a field of a 422. */
export const FIELD_ERROR = { required: "required", tooLong: "tooLong" } as const;

export const OWNER_TIME_ZONE = "Europe/Berlin";
export const NOT_GIVEN = "(not given)";
