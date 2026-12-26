// The Worker as Cloudflare calls it: the real dependencies and Durable Object, with only the email
// binding and the network replaced.

import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { env as bindings } from "cloudflare:workers";
import { type Challenge, solveChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, post } from "@/app/_specs_/mocks";
import { signState } from "@/app/chat/_specs_/states";
import { DELTA, DONE, streamOf } from "@/app/chat/_specs_/streams";
import worker, { type TEnv } from "@/entry";

const send = vi.fn<TEnv["EMAIL"]["send"]>();
const fetchMock = vi.fn<typeof fetch>();
const ENV = {
  EMAIL: { send },
  USED_NONCES: bindings.USED_NONCES,
  // The slash at the end must not double.
  AGENT_URL: "http://127.0.0.1:8788/",
  MAIL_FROM: "site@owner.test",
  MAIL_TO: "owner@mail.test",
  ALTCHA_HMAC_KEY: "altcha-key",
  CHAT_STATE_HMAC_KEY: "state-key",
} satisfies TEnv;

beforeEach(() => {
  send.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function call(request: Request, env: TEnv = ENV): Promise<Response> {
  const context = createExecutionContext();
  const incoming = new Request<unknown, IncomingRequestCfProperties>(request);
  const response = await worker.fetch(incoming, env, context);
  await waitOnExecutionContext(context);
  return response;
}

async function solvedPayload(): Promise<string> {
  const response = await call(get("/api/contact/challenge"));
  const challenge = await response.json<Challenge>();
  return btoa(
    JSON.stringify({ challenge, solution: await solveChallenge({ challenge, deriveKey }) }),
  );
}

it("sends a Contact request with a solved human check to the Owner", async () => {
  const body = { name: "Ada", company: "Engines", altcha: await solvedPayload() };
  expect((await call(post("/api/contact", body))).status).toBe(204);
  expect(send).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ from: ENV.MAIL_FROM, to: ENV.MAIL_TO }),
  );
});

it("accepts a solved human check once, for Contact and Chat together", async () => {
  vi.spyOn(console, "warn").mockReturnValue();
  const altcha = await solvedPayload();
  const contact = { name: "Ada", company: "Engines", altcha };
  expect((await call(post("/api/contact", contact))).status).toBe(204);
  expect((await call(post("/api/contact", contact))).status).toBe(400);
  expect((await call(post("/api/chat", { message: "Hello", altcha }))).status).toBe(400);
  expect(send).toHaveBeenCalledOnce();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("streams the Agent's answer to a message with a signed state", async () => {
  fetchMock.mockResolvedValue(new Response(streamOf(DELTA, DONE)));
  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const state = signState({ expiresAt }, ENV.CHAT_STATE_HMAC_KEY);
  const response = await call(post("/api/chat", { message: "Hello", state }));
  expect(await response.text()).toBe(DELTA + DONE);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8788/chat");
});

it("wakes the Agent when the chat asks for its challenge", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 405 }));
  expect((await call(get("/api/chat/challenge"))).status).toBe(200);
  expect(fetchMock).toHaveBeenCalledOnce();
});

describe("the sign-in to the Agent", () => {
  const signedFetch = vi.fn<GcpCredentialBinding["fetch"]>();
  const AGENT = { fetch: signedFetch };
  const warn = vi.fn<typeof console.warn>();

  beforeEach(() => {
    signedFetch.mockReset().mockResolvedValue(new Response(null, { status: 405 }));
    vi.spyOn(console, "warn").mockImplementation(warn.mockReset());
  });

  it("sends every call through the binding, never around it", async () => {
    await call(get("/api/chat/challenge"), { ...ENV, AGENT_URL: "https://agent.example", AGENT });
    expect(signedFetch).toHaveBeenCalledExactlyOnceWith(
      "https://agent.example/chat",
      expect.anything(),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    "https://agent.example",
    "http://127.0.0.1.agent.example",
    "http://localhost@evil.test",
    "",
  ])("calls nobody at %j without the binding, and the chat is unavailable", async (url) => {
    const env: TEnv = { ...ENV, AGENT_URL: url };
    const state = signState(
      { expiresAt: Math.floor(Date.now() / 1000) + 60 },
      ENV.CHAT_STATE_HMAC_KEY,
    );
    expect((await call(post("/api/chat", { message: "Hello", state }), env)).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("AGENT binding"));
  });

  it("calls an Agent on this machine without a sign-in", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 405 }));
    await call(get("/api/chat/challenge"), ENV);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

it("keeps health up when no variable or secret is set", async () => {
  const env: TEnv = { EMAIL: ENV.EMAIL, USED_NONCES: ENV.USED_NONCES };
  expect((await call(get("/api/health"), env)).status).toBe(200);
  await expect(call(get("/api/contact/challenge"), env)).rejects.toThrow("ALTCHA_HMAC_KEY");
});
