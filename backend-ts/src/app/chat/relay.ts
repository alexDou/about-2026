// Passes the Agent's events on to the browser as they arrive, and makes sure the answer has an end.

import { EVENT_END, LAST_EVENT } from "./config";
import type { TPiece } from "./types";

const LAST_EVENT_LINES = Object.values(LAST_EVENT).map((name) => `event: ${name}\n`);
const ERROR_EVENT = `event: ${LAST_EVENT.error}\ndata: {}${EVENT_END}`;

/**
 * Whole events only: half of one would swallow the `error` event that follows it. That event is added
 * when the stream breaks or stops without a last event.
 */
export function relay(answer: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const reader = answer.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let waiting = "";
  let hasEnded = false;
  let hasLeft = false;

  return new ReadableStream({
    async pull(controller) {
      let events = "";
      while (!events) {
        // Each piece follows the one before, so they cannot be read at the same time.
        // oxlint-disable-next-line no-await-in-loop
        const { piece, isBroken } = await readPiece(reader);
        if (hasLeft) {
          return;
        }
        if (!piece) {
          if (isBroken) {
            console.warn("The Agent's stream broke");
          } else if (!hasEnded) {
            console.warn("The Agent's answer stopped without a last event");
          }
          if (!hasEnded) {
            controller.enqueue(encoder.encode(ERROR_EVENT));
          }
          controller.close();
          return;
        }
        [events, waiting] = splitEvents(waiting + decoder.decode(piece, { stream: true }));
      }
      hasEnded = endsAnswer(events);
      controller.enqueue(encoder.encode(events));
    },
    /** The Visitor left: dropping the stream stops the Agent. */
    async cancel(reason) {
      hasLeft = true;
      await reader.cancel(reason);
    },
  });
}

/** The next piece; none when the stream has stopped or broken. */
async function readPiece(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<TPiece> {
  try {
    const { value } = await reader.read();
    return { piece: value, isBroken: false };
  } catch {
    return { isBroken: true };
  }
}

/** The whole events, and what has arrived of the next one. */
function splitEvents(text: string): [events: string, rest: string] {
  const lastEnd = text.lastIndexOf(EVENT_END);
  if (lastEnd === -1) {
    return ["", text];
  }
  const end = lastEnd + EVENT_END.length;
  return [text.slice(0, end), text.slice(end)];
}

/** Whether the last of these whole events is one that ends an answer. */
function endsAnswer(events: string): boolean {
  const last = events.split(EVENT_END).at(-2) ?? "";
  return LAST_EVENT_LINES.some((line) => last.startsWith(line));
}
