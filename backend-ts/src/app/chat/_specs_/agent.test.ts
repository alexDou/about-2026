// The Agent client against a mocked `fetch`.

import { beforeEach, describe, expect, it, vi } from "vitest";
import { createAgent } from "../agent";
import type { TFetch } from "../types";
import { DELTA, DONE, streamOf } from "./streams";

const URL = "https://agent.example/chat";
const warn = vi.spyOn(console, "warn");
const fetchMock = vi.fn<TFetch>();
const agent = createAgent({ fetch: fetchMock, url: "https://agent.example" });

beforeEach(() => {
  warn.mockReset().mockReturnValue();
  fetchMock.mockReset();
});

/** A response whose unread body tells when it is dropped. */
function answer(status: number) {
  const cancel = vi.fn<() => void>();
  return { response: new Response(new ReadableStream({ cancel }), { status }), cancel };
}

describe("ask", () => {
  it("posts the message and the state and gives the answer's stream", async () => {
    fetchMock.mockResolvedValue(new Response(streamOf(DELTA, DONE)));
    const stream = await agent.ask({ message: "Grüße", state: "a.b" });
    expect(await new Response(stream).text()).toBe(DELTA + DONE);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(URL, {
      method: "POST",
      headers: { "cf-connecting-ip": "0.0.0.0", "content-type": "application/json" },
      body: JSON.stringify({ message: "Grüße", state: "a.b" }),
      redirect: "manual",
    });
  });

  it("sends a first message without a state", async () => {
    fetchMock.mockResolvedValue(new Response(streamOf(DONE)));
    await agent.ask({ message: "Hello", state: undefined });
    expect(fetchMock.mock.calls[0]?.[1].body).toBe('{"message":"Hello"}');
  });

  it.each([302, 400, 401, 403, 404, 422, 429, 500, 503])(
    "has no answer when the Agent says %i, and drops the body",
    async (status) => {
      const { response, cancel } = answer(status);
      fetchMock.mockResolvedValue(response);
      expect(await agent.ask({ message: "Hello" })).toBeNull();
      expect(cancel).toHaveBeenCalledOnce();
      expect(warn).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(String(status)));
    },
  );

  it("has no answer when the Agent says 200 without a body", async () => {
    fetchMock.mockResolvedValue(new Response(null));
    expect(await agent.ask({ message: "Hello" })).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });

  it("has no answer when the Agent cannot be reached", async () => {
    fetchMock.mockRejectedValue(new Error("refused"));
    expect(await agent.ask({ message: "Hello" })).toBeNull();
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("wake", () => {
  it("asks for nothing and drops the answer", async () => {
    const { response, cancel } = answer(405);
    fetchMock.mockResolvedValue(response);
    await agent.wake();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(URL, {
      headers: { "cf-connecting-ip": "0.0.0.0" },
      redirect: "manual",
    });
    expect(cancel).toHaveBeenCalledOnce();
  });

  it("never throws", async () => {
    fetchMock.mockRejectedValue(new Error("refused"));
    await expect(agent.wake()).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledExactlyOnceWith("The Agent was not woken");
  });
});
