/** Who says a message. */
export const CHAT_SENDER = { agent: "agent", visitor: "visitor" } as const;

/** What the Agent is doing: nothing, working on an answer, or writing it. */
export const CONVERSATION_PHASE = {
  idle: "idle",
  thinking: "thinking",
  answering: "answering",
} as const;

/** What the Visitor is told under the last message. */
export const CONVERSATION_NOTICE = {
  closed: "closed",
  full: "full",
  expired: "expired",
  visitorLimit: "visitorLimit",
  unavailable: "unavailable",
  notSent: "notSent",
  interrupted: "interrupted",
} as const;

/** The notices after which only a new Conversation goes on. */
export const FINAL_NOTICES = [
  CONVERSATION_NOTICE.closed,
  CONVERSATION_NOTICE.full,
  CONVERSATION_NOTICE.expired,
] as const;

/**
 * How long a fetched challenge is used. The backend's lives 5 minutes; the rest is for solving and
 * sending it. Counted from its arrival, so a Visitor's wrong clock does no harm.
 */
export const CHALLENGE_USE_MS = 4 * 60_000;
