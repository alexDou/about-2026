// The Worker as Cloudflare calls it: the real dependencies, with only the email binding and the
// network replaced.

import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { type Challenge, solveChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { get, post } from "@/app/_specs_/mocks";
import { signState } from "@/app/chat/_specs_/states";
import { DELTA, DONE, streamOf } from "@/app/chat/_specs_/streams";
import worker, { type TEnv } from "@/entry";

const send = vi.fn<TEnv["EMAIL"]["send"]>();
const fetchMock = vi.fn<typeof fetch>();
const ENV = {
  EMAIL: { send },
  // The slash at the end must not double.
  AGENT_URL: "https://agent.example/",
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
afterEach(() => vi.unstubAllGlobals());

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

it("streams the Agent's answer to a message with a signed state", async () => {
  fetchMock.mockResolvedValue(new Response(streamOf(DELTA, DONE)));
  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const state = signState({ expiresAt }, ENV.CHAT_STATE_HMAC_KEY);
  const response = await call(post("/api/chat", { message: "Hello", state }));
  expect(await response.text()).toBe(DELTA + DONE);
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://agent.example/chat");
});

it("wakes the Agent when the chat asks for its challenge", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 405 }));
  expect((await call(get("/api/chat/challenge"))).status).toBe(200);
  expect(fetchMock).toHaveBeenCalledOnce();
});

it("keeps health up when no variable or secret is set", async () => {
  const env: TEnv = { EMAIL: ENV.EMAIL };
  expect((await call(get("/api/health"), env)).status).toBe(200);
  await expect(call(get("/api/contact/challenge"), env)).rejects.toThrow("ALTCHA_HMAC_KEY");
});
