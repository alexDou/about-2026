/** Where the backend answers, on the site's own address. The dev server proxies it to the Worker. */
export const API_PREFIX = "/api";

/** The media type of every body but the chat's stream. */
export const JSON_TYPE = "application/json";

/** Where the backend says it is up, under `API_PREFIX`: `GET`. */
export const HEALTH_PATH = "/health";

// Values of the Contact contract, mirrored by `backend-ts/src/app/contact/config.ts`.

/** The most characters each Contact field may hold, in code points (as zod's `max` counts). */
export const CONTACT_LIMITS = { name: 80, company: 100, position: 120, contact: 200 } as const;

/** The most characters the human check payload and the honeypot may hold. */
export const ALTCHA_MAX_LENGTH = 2048;
export const WEBSITE_MAX_LENGTH = CONTACT_LIMITS.contact;

/** Where a Contact request goes, under `API_PREFIX`: `POST`. */
export const CONTACT_PATH = "/contact";

/** Where Contact's human check fetches its challenge, under `API_PREFIX`: `GET`, answered with a `TChallengeResponse`. */
export const CONTACT_CHALLENGE_PATH = `${CONTACT_PATH}/challenge` as const;

/** The same as a full address, for the widget, which fetches it by itself. */
export const CONTACT_CHALLENGE_URL = `${API_PREFIX}${CONTACT_CHALLENGE_PATH}` as const;

/** What `POST /api/contact` answers. A filled honeypot gets a silent `sent` too. */
export const CONTACT_STATUS = {
  sent: 204,
  invalidFields: 422,
  failedHumanCheck: 400,
  limitReached: 429,
  emailNotSent: 502,
} as const;

/** What the backend says is wrong with a field of a `422`. */
export const CONTACT_FIELD_ERROR = { required: "required", tooLong: "tooLong" } as const;

/** What a Contact request came to, as the form shows it. */
export const CONTACT_OUTCOME = {
  sent: "sent",
  invalidFields: "invalidFields",
  limitReached: "limitReached",
  failed: "failed",
} as const;

// Values of the Chat contract, mirrored by `backend-ts/src/app/chat/config.ts`.

/** The most characters a Visitor's message may hold, in code points. */
export const CHAT_MESSAGE_MAX_LENGTH = 1000;

/** The most messages a Visitor can send in one Conversation. */
export const CONVERSATION_MAX_MESSAGES = 20;

/** The most characters a signed state may hold. */
export const CHAT_STATE_MAX_LENGTH = 400_000;

/** Where a message goes, under `API_PREFIX`: `POST`, answered with the events of the answer. */
export const CHAT_PATH = "/chat";

/** Where Chat's human check fetches its challenge, under `API_PREFIX`: `GET`, answered with a `TChallengeResponse`. */
export const CHAT_CHALLENGE_PATH = `${CHAT_PATH}/challenge` as const;

/** What `POST /api/chat` answers. `refused`: a failed human check, or a changed or expired state. */
export const CHAT_STATUS = {
  stream: 200,
  refused: 400,
  invalidMessage: 422,
  limitReached: 429,
  unavailable: 503,
} as const;

/** The events of an answer's stream. */
export const CHAT_EVENT = {
  delta: "delta",
  withdrawn: "withdrawn",
  done: "done",
  error: "error",
} as const;

/** How the Conversation stands after an answer. */
export const CONVERSATION_STATUS = { open: "open", closed: "closed", full: "full" } as const;

/** Whose limit a `429` reports. */
export const CHAT_LIMIT = { visitor: "visitor", site: "site" } as const;

/** What `streamChatAnswer` gives, beside the contract's events, when no answer came. */
export const CHAT_FAILED = "failed";

/** Why no answer came. `unavailable`: the site's limit, or the Agent is down. */
export const CHAT_FAILURE = {
  refused: "refused",
  visitorLimit: "visitorLimit",
  unavailable: "unavailable",
  notSent: "notSent",
} as const;
