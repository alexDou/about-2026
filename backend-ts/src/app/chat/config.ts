// Values of the Chat contract, mirrored by `frontend/src/services/api/config.ts` and
// `agent/src/app/chat/models.py`. Lengths are in code points, as zod's `max` counts.

export const MESSAGE_MAX_LENGTH = 1000;
export const ANSWER_MAX_LENGTH = 2000;
export const CONVERSATION_MAX_MESSAGES = 20;

/** The third Unrelated prompt closes the Conversation. */
export const UNRELATED_MAX = 3;

/** Room for a full Conversation at the limits above, four bytes a character, in base64. */
export const STATE_MAX_LENGTH = 400_000;

/** What `POST /api/chat` answers. `refused`: a failed human check, or a state that cannot go on. */
export const CHAT_STATUS = {
  stream: 200,
  refused: 400,
  invalidMessage: 422,
  limitReached: 429,
  unavailable: 503,
} as const;

/**
 * Sent with every request to the Agent. Cloudflare may add the Visitor's address to a Worker's
 * requests under this name; a value set here takes its place.
 */
export const NO_ADDRESS = { "cf-connecting-ip": "0.0.0.0" } as const;

/** The events that end an answer. */
export const LAST_EVENT = { done: "done", error: "error" } as const;

/** What ends one server-sent event. */
export const EVENT_END = "\n\n";
