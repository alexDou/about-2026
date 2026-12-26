// The Agent's events as it sends them. The same frames as in agent/tests/chat/test_models.py.

export const DELTA = 'event: delta\ndata: {"text":"Grüße\\nAlex"}\n\n';
export const WITHDRAWN = "event: withdrawn\ndata: {}\n\n";
export const DONE = 'event: done\ndata: {"state":"a.b","conversation":"open","contact":true}\n\n';
export const ERROR = "event: error\ndata: {}\n\n";

type TChunk = string | Uint8Array;

function encode(chunk: TChunk): Uint8Array {
  return typeof chunk === "string" ? new TextEncoder().encode(chunk) : chunk;
}

export function streamOf(...chunks: TChunk[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encode(chunk));
      }
      controller.close();
    },
  });
}

/** Gives the chunks, then breaks. */
export function breakingStream(...chunks: TChunk[]): ReadableStream<Uint8Array> {
  const left = [...chunks];
  return new ReadableStream({
    pull(controller) {
      const chunk = left.shift();
      if (chunk === undefined) {
        controller.error(new Error("connection lost"));
      } else {
        controller.enqueue(encode(chunk));
      }
    },
  });
}
