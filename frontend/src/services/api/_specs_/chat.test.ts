import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchChatChallenge, streamChatAnswer } from "../chat";
import { CHAT_EVENT, CHAT_FAILURE } from "../config";
import type { TChatAnswerPart } from "../types";

afterEach(() => vi.unstubAllGlobals());

function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn<typeof fetch>();
  if (response instanceof Error) fetchMock.mockRejectedValue(response);
  else fetchMock.mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** A `200` whose body arrives in these pieces; `breaks` ends it with a network error. */
function stream(pieces: readonly Uint8Array[], breaks = false) {
  let next = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      const piece = pieces[next++];
      if (piece) controller.enqueue(piece);
      else if (breaks) controller.error(new TypeError("network"));
      else controller.close();
    },
  });
  return new Response(body, { headers: { "content-type": "text/event-stream" } });
}

const bytes = (text: string) => new TextEncoder().encode(text);

async function answer(request = { message: "Hello" }): Promise<TChatAnswerPart[]> {
  const parts: TChatAnswerPart[] = [];
  for await (const part of streamChatAnswer(request)) parts.push(part);
  return parts;
}

const DELTA = 'event: delta\ndata: {"text":"Grüße\\nAlex"}\n\n';
const DONE = 'event: done\ndata: {"state":"a.b","conversation":"open","contact":true}\n\n';
const deltaEvent = { event: CHAT_EVENT.delta, data: { text: "Grüße\nAlex" } };
const doneEvent = {
  event: CHAT_EVENT.done,
  data: { state: "a.b", conversation: "open", contact: true },
};
const errorEvent = { event: CHAT_EVENT.error, data: {} };
const failed = (reason: string) => [{ event: "failed", reason }];

describe("streamChatAnswer", () => {
  it("posts the message and its state as JSON", async () => {
    const fetchMock = stubFetch(stream([bytes(DONE)]));
    await answer({ message: "Hello", state: "a.b" } as { message: string });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/chat");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ message: "Hello", state: "a.b" });
  });

  it("gives the events in order", async () => {
    stubFetch(stream([bytes(DELTA + DONE)]));
    await expect(answer()).resolves.toEqual([deltaEvent, doneEvent]);
  });

  it("puts an event together that arrives in pieces, a letter's bytes included", async () => {
    const all = bytes(DELTA + DONE);
    stubFetch(stream(Array.from(all, (byte) => Uint8Array.of(byte))));
    await expect(answer()).resolves.toEqual([deltaEvent, doneEvent]);
  });

  it("gives an event as soon as it is whole", async () => {
    let push!: (piece: Uint8Array) => void;
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        push = (piece) => controller.enqueue(piece);
      },
    });
    stubFetch(new Response(body));
    const parts = streamChatAnswer({ message: "Hello" });
    const first = parts.next();
    push(bytes(DELTA));
    await expect(first).resolves.toEqual({ done: false, value: deltaEvent });
    await parts.return(undefined);
  });

  it.each([
    ["breaks", () => stream([bytes(DELTA)], true)],
    ["stops without a last event", () => stream([bytes(DELTA)])],
    ["holds something that is no event", () => stream([bytes(`${DELTA}event: noise\n\n`)])],
    ["holds broken JSON", () => stream([bytes(`${DELTA}event: delta\ndata: {\n\n`)])],
  ])("ends with an error when the stream %s", async (_case, response) => {
    stubFetch(response());
    await expect(answer()).resolves.toEqual([deltaEvent, errorEvent]);
  });

  it("gives nothing after the last event", async () => {
    stubFetch(stream([bytes(DONE + DELTA)]));
    await expect(answer()).resolves.toEqual([doneEvent]);
  });

  it.each([
    [400, { detail: "Invalid state" }, CHAT_FAILURE.refused],
    [422, { detail: "Invalid message" }, CHAT_FAILURE.notSent],
    [429, { detail: "Limit reached", limit: "visitor" }, CHAT_FAILURE.visitorLimit],
    [429, { detail: "Limit reached", limit: "site" }, CHAT_FAILURE.unavailable],
    [429, "Too many", CHAT_FAILURE.unavailable],
    [503, { detail: "The Agent is unavailable" }, CHAT_FAILURE.unavailable],
    [500, "Oops", CHAT_FAILURE.notSent],
  ])("says why a message was not answered: %i %j", async (status, body, reason) => {
    stubFetch(Response.json(body, { status }));
    await expect(answer()).resolves.toEqual(failed(reason));
  });

  it("says that the message was not sent when the backend cannot be reached", async () => {
    stubFetch(new TypeError("network"));
    await expect(answer()).resolves.toEqual(failed(CHAT_FAILURE.notSent));
  });

  it("passes the abort signal on", async () => {
    const fetchMock = stubFetch(stream([bytes(DONE)]));
    const { signal } = new AbortController();
    await streamChatAnswer({ message: "Hello" }, signal).next();
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(signal);
  });
});

describe("fetchChatChallenge", () => {
  it("fetches the challenge of the contract", async () => {
    const fetchMock = stubFetch(Response.json({ signature: "s" }));
    await expect(fetchChatChallenge()).resolves.toEqual({ signature: "s" });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/chat/challenge");
  });
});
