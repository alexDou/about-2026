import type { z } from "zod";
import type { chatEventSchema, chatLimitResponseSchema, chatRequestSchema } from "./chat-schema";
import type {
  CHAT_FAILED,
  CHAT_FAILURE,
  CONTACT_FIELD_ERROR,
  CONTACT_OUTCOME,
  CONTACT_STATUS,
} from "./config";
import type { contactRequestSchema } from "./contact-schema";

export type THealthResponse = {
  status: "ok";
};

/** Every error answers `{ detail }` with a stable, static message. */
export type TErrorResponse = {
  detail: string;
};

/** A cleaned Contact request, as `POST /api/contact` takes it. */
export type TContactRequest = z.output<typeof contactRequestSchema>;

/** One invalid field of a `422`: `field` is a field of the request, `error` what is wrong with it. */
export type TContactFieldError = {
  field: string;
  error: (typeof CONTACT_FIELD_ERROR)[keyof typeof CONTACT_FIELD_ERROR];
};

/** What a Contact request came to: sent, refused for these fields, over a rate limit, or failed some
 * other way. */
export type TContactOutcome =
  | { kind: typeof CONTACT_OUTCOME.sent }
  | { kind: typeof CONTACT_OUTCOME.invalidFields; fields: TContactFieldError[] }
  | { kind: typeof CONTACT_OUTCOME.limitReached }
  | { kind: typeof CONTACT_OUTCOME.failed };

export type TContactStatus = (typeof CONTACT_STATUS)[keyof typeof CONTACT_STATUS];

/** The parameters of an ALTCHA v2 challenge (`altcha` from PyPI, the `altcha` widget from npm). */
export type TChallengeParameters = {
  algorithm: string;
  cost: number;
  keyLength: number;
  keyPrefix: string;
  nonce: string;
  salt: string;
  /** Unix time in seconds after which the challenge is refused. */
  expiresAt: number;
  keySignature?: string;
};

/** `GET /api/contact/challenge` and `GET /api/chat/challenge`: an ALTCHA v2 challenge signed with the backend's key. */
export type TChallengeResponse = {
  parameters: TChallengeParameters;
  signature: string;
};

/** A cleaned `POST /api/chat`: `altcha` with a Conversation's first message, then `state`. */
export type TChatRequest = z.output<typeof chatRequestSchema>;

/** One event of an answer's stream. */
export type TChatEvent = z.output<typeof chatEventSchema>;

export type TChatFailure = (typeof CHAT_FAILURE)[keyof typeof CHAT_FAILURE];

/** What `streamChatAnswer` gives: an event of the answer, or why there is none. */
export type TChatAnswerPart =
  | TChatEvent
  | { readonly event: typeof CHAT_FAILED; readonly reason: TChatFailure };

/** A `429` of `POST /api/chat`. */
export type TChatLimitResponse = z.output<typeof chatLimitResponseSchema>;
