// The rules of the Chat contract. The frontend and the Agent hold the same ones
// (`frontend/src/services/api/chat-schema.ts`, `agent/src/app/chat/`), so they change together.

import { z } from "zod";
import { ALTCHA_MAX_LENGTH } from "@/app/human-check";
import { LIMIT } from "@/app/rate-limit";
import {
  ANSWER_MAX_LENGTH,
  CONVERSATION_MAX_MESSAGES,
  MESSAGE_MAX_LENGTH,
  STATE_MAX_LENGTH,
  UNRELATED_MAX,
} from "./config";

const LINE_BREAKS = /\r\n|[\v\f\r\u0085\u2028\u2029]/gu;
/** Unicode category Cc without the line feed. */
const CONTROL_CHARACTERS = /[^\P{Cc}\n]/gu;

/** A message keeps its lines; tabs become spaces, other control characters go, then it is trimmed. */
function clean(message: string): string {
  return message
    .replace(LINE_BREAKS, "\n")
    .replaceAll("\t", " ")
    .replace(CONTROL_CHARACTERS, "")
    .trim();
}

/**
 * What lets a message in, read before the message is: `altcha` with a Conversation's first message,
 * `state` with every other.
 */
export const chatAccessSchema = z.object({
  altcha: z.string().min(1).max(ALTCHA_MAX_LENGTH).optional(),
  state: z.string().min(1).max(STATE_MAX_LENGTH).optional(),
});

/** `POST /api/chat`. */
export const chatRequestSchema = chatAccessSchema.extend({
  message: z.string().transform(clean).pipe(z.string().min(1).max(MESSAGE_MAX_LENGTH)),
});

/** The body of a `429`: whose limit is reached. */
export const chatLimitResponseSchema = z.object({ detail: z.string(), limit: z.enum(LIMIT) });

const turnSchema = z.object({
  message: z.string().min(1).max(MESSAGE_MAX_LENGTH),
  answer: z.string().min(1).max(ANSWER_MAX_LENGTH),
});

/** The signed state of a Conversation, once its signature is checked. */
export const chatStateSchema = z.object({
  version: z.literal(1),
  conversationId: z.string().min(1),
  /** Unix time in seconds from which the state is refused. */
  expiresAt: z.int(),
  /** Messages the Visitor has sent, blocked ones included, and the Unrelated prompts among them. */
  messages: z.int().min(1).max(CONVERSATION_MAX_MESSAGES),
  unrelated: z.int().min(0).max(UNRELATED_MAX),
  turns: z.array(turnSchema).max(CONVERSATION_MAX_MESSAGES),
});
