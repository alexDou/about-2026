// `/api/chat` through the route table, with the Agent client mocked along its contract.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHALLENGE,
  NOW,
  STATE_KEY,
  get,
  mockDependencies,
  mockHumanCheck,
  post,
} from "@/app/_specs_/mocks";
import { type TDependencies, dispatch } from "@/app/routes";
import type { TAgent } from "../types";
import { signState } from "./states";
import { DELTA, DONE, ERROR, breakingStream, streamOf } from "./streams";

const FIRST = { message: "Hello", altcha: "payload" };

const agent = { ask: vi.fn<TAgent["ask"]>(), wake: vi.fn<TAgent["wake"]>() };

beforeEach(() => {
  agent.ask.mockReset().mockImplementation(async () => streamOf(DELTA, DONE));
  agent.wake.mockReset().mockResolvedValue();
  vi.spyOn(console, "warn").mockReturnValue();
});
afterEach(() => vi.restoreAllMocks());

async function send(body: unknown, given: Partial<TDependencies> = {}): Promise<Response> {
  return dispatch(post("/api/chat", body), mockDependencies({ agent, ...given }));
}

describe("a message", () => {
  it("gets the Agent's stream", async () => {
    const response = await send(FIRST);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/event-stream");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe(DELTA + DONE);
  });

  it("reaches the Agent cleaned and without the human check", async () => {
    await send({ ...FIRST, message: "  One\r\ntwo\0 " });
    expect(agent.ask).toHaveBeenCalledExactlyOnceWith({ message: "One\ntwo", state: undefined });
  });

  it("needs no human check when it carries a state", async () => {
    const humanCheck = mockHumanCheck();
    const state = signState();
    expect((await send({ message: "And?", state }, { humanCheck })).status).toBe(200);
    expect(agent.ask).toHaveBeenCalledExactlyOnceWith({ message: "And?", state });
    expect(humanCheck.verify).not.toHaveBeenCalled();
  });

  it("gets 503 when the Agent has no answer", async () => {
    agent.ask.mockResolvedValue(null);
    const response = await send(FIRST);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ detail: "The Agent is unavailable" });
  });

  it("gets an error event when the answer breaks", async () => {
    agent.ask.mockResolvedValue(breakingStream(DELTA));
    expect(await (await send(FIRST)).text()).toBe(DELTA + ERROR);
  });
});

describe("a message that is not let in", () => {
  it("gets 400 when the human check fails, before the message is checked", async () => {
    const humanCheck = mockHumanCheck({ passes: false });
    const response = await send({ ...FIRST, message: "" }, { humanCheck });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ detail: "Human check failed" });
    expect(humanCheck.verify).toHaveBeenCalledExactlyOnceWith("payload");
    expect(agent.ask).not.toHaveBeenCalled();
  });

  it.each([
    "",
    "not json",
    "[]",
    { message: "Hello" },
    { message: "Hello", altcha: "" },
    { message: "Hello", altcha: null },
    { message: "Hello", altcha: 7 },
    { message: "Hello", altcha: "x".repeat(2049) },
    { message: "Hello", state: "" },
    { message: "Hello", state: null },
    { message: "Hello", state: "x".repeat(400_001) },
  ])("gets 400 without a usable payload or state (%#)", async (body) => {
    const humanCheck = mockHumanCheck();
    expect((await send(body, { humanCheck })).status).toBe(400);
    expect(humanCheck.verify).not.toHaveBeenCalled();
    expect(agent.ask).not.toHaveBeenCalled();
  });

  it.each([
    ["forged", "a.b"],
    ["changed", signState().slice(0, -1)],
    ["another key's", signState({}, `not-${STATE_KEY}`)],
    ["expired", signState({ expiresAt: NOW.getTime() / 1000 })],
    ["closed", signState({ unrelated: 3 })],
    ["full", signState({ messages: 20 })],
  ])("gets 400 for a state that is %s, whatever else it carries", async (_reason, state) => {
    const response = await send({ ...FIRST, state });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ detail: "Invalid state" });
    expect(agent.ask).not.toHaveBeenCalled();
  });
});

describe.each([{ altcha: "payload" }, { state: signState() }])("with %j", (access) => {
  it.each(["", "  \n ", "x".repeat(1001), 7, null, undefined])(
    "answers 422 to the message %j",
    async (message) => {
      const response = await send({ ...access, message });
      expect(response.status).toBe(422);
      expect(await response.json()).toEqual({ detail: "Invalid message" });
      expect(agent.ask).not.toHaveBeenCalled();
    },
  );
});

it("hands out a challenge without waiting for the Agent to wake", async () => {
  const waking = Promise.withResolvers<void>();
  agent.wake.mockReturnValue(waking.promise);
  const runInBackground = vi.fn<TDependencies["runInBackground"]>();
  const response = await dispatch(
    get("/api/chat/challenge"),
    mockDependencies({ agent, runInBackground }),
  );
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual(CHALLENGE);
  expect(runInBackground).toHaveBeenCalledExactlyOnceWith(waking.promise);
  waking.resolve();
});
