import { chatEventSchema, chatLimitResponseSchema } from "./chat-schema";
import { ApiError, getJson, openPost } from "./client";
import {
  CHAT_CHALLENGE_PATH,
  CHAT_EVENT,
  CHAT_FAILED,
  CHAT_FAILURE,
  CHAT_LIMIT,
  CHAT_PATH,
  CHAT_STATUS,
} from "./config";
import type {
  TChallengeResponse,
  TChatAnswerPart,
  TChatEvent,
  TChatFailure,
  TChatRequest,
} from "./types";

const EVENT_END = "\n\n";
const EVENT_FIELD = "event: ";
const DATA_FIELD = "data: ";
const BROKEN_OFF: TChatEvent = { event: CHAT_EVENT.error, data: {} };

/** The human check's challenge for a Conversation's first message. Asking for it wakes the Agent. */
export function fetchChatChallenge(signal?: AbortSignal): Promise<TChallengeResponse> {
  return getJson<TChallengeResponse>(CHAT_CHALLENGE_PATH, { signal });
}

/** One event of the stream, checked against the contract. The Worker writes its data in one line. */
function readEvent(text: string): TChatEvent {
  const lines = text.split("\n");
  const field = (name: string) => lines.find((line) => line.startsWith(name))?.slice(name.length);
  return chatEventSchema.parse({
    event: field(EVENT_FIELD),
    data: JSON.parse(field(DATA_FIELD) ?? "null"),
  });
}

/** The stream's events, each as soon as it is whole. Throws when the stream breaks or is not the contract's. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<TChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let waiting = "";
  try {
    while (true) {
      // Each piece follows the one before, so they cannot be read at the same time.
      // oxlint-disable-next-line no-await-in-loop
      const { done, value } = await reader.read();
      if (done) return;
      const events = (waiting + decoder.decode(value, { stream: true })).split(EVENT_END);
      waiting = events.pop() ?? "";
      // One by one: what came before a broken event still counts.
      for (const event of events) yield readEvent(event);
    }
  } finally {
    // Also when the reader stops early. A stream that broke has nothing left to cancel.
    await reader.cancel().catch(() => undefined);
  }
}

/** Why the backend answered without a stream, or was not reached. */
function failureOf(error: unknown): TChatFailure {
  if (!(error instanceof ApiError)) return CHAT_FAILURE.notSent;
  if (error.status === CHAT_STATUS.refused) return CHAT_FAILURE.refused;
  if (error.status === CHAT_STATUS.unavailable) return CHAT_FAILURE.unavailable;
  if (error.status === CHAT_STATUS.limitReached) {
    const { data } = chatLimitResponseSchema.safeParse(error.body);
    return data?.limit === CHAT_LIMIT.visitor
      ? CHAT_FAILURE.visitorLimit
      : CHAT_FAILURE.unavailable;
  }
  return CHAT_FAILURE.notSent;
}

/**
 * Sends a message and gives the parts of its answer as they arrive. Never throws: it ends with
 * `done`, with `error` when the answer broke off, or with a `failed` alone when none came.
 */
export async function* streamChatAnswer(
  request: TChatRequest,
  signal?: AbortSignal,
): AsyncGenerator<TChatAnswerPart, void> {
  let response: Response;
  try {
    response = await openPost(CHAT_PATH, request, { signal });
  } catch (error) {
    yield { event: CHAT_FAILED, reason: failureOf(error) };
    return;
  }
  try {
    if (response.body) {
      for await (const event of readEvents(response.body)) {
        yield event;
        if (event.event === CHAT_EVENT.done || event.event === CHAT_EVENT.error) return;
      }
    }
  } catch {
    // Broken off, as a stream that stops without a last event.
  }
  yield BROKEN_OFF;
}
