import { z } from "zod";
import {
  ALTCHA_MAX_LENGTH,
  CHAT_EVENT,
  CHAT_LIMIT,
  CONVERSATION_STATUS,
  CHAT_MESSAGE_MAX_LENGTH,
  CHAT_STATE_MAX_LENGTH,
} from "./config";

// The Chat contract (Unit 7.0). The backend holds the same rules
// (`backend-ts/src/app/chat/schema.ts`), so the two change together.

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

/** `POST /api/chat`: `altcha` with a Conversation's first message, `state` with every other. */
export const chatRequestSchema = z.object({
  message: z.string().transform(clean).pipe(z.string().min(1).max(CHAT_MESSAGE_MAX_LENGTH)),
  altcha: z.string().min(1).max(ALTCHA_MAX_LENGTH).optional(),
  state: z.string().min(1).max(CHAT_STATE_MAX_LENGTH).optional(),
});

/** One server-sent event of an answer: its name, and its data parsed from JSON. */
export const chatEventSchema = z.discriminatedUnion("event", [
  z.object({ event: z.literal(CHAT_EVENT.delta), data: z.object({ text: z.string() }) }),
  z.object({ event: z.literal(CHAT_EVENT.withdrawn), data: z.object({}) }),
  z.object({
    event: z.literal(CHAT_EVENT.done),
    data: z.object({
      state: z.string(),
      conversation: z.enum(CONVERSATION_STATUS),
      contact: z.boolean(),
    }),
  }),
  z.object({ event: z.literal(CHAT_EVENT.error), data: z.object({}) }),
]);

/** The body of a `429`. */
export const chatLimitResponseSchema = z.object({
  detail: z.string(),
  limit: z.enum(CHAT_LIMIT),
});
