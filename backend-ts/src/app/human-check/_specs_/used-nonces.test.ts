// The Durable Object with its real SQL storage. Each test has an object of its own.

import { runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const NOW_SECONDS = 1_795_000_000;
const EXPIRES_AT = NOW_SECONDS + 300;

function setClock(seconds: number): void {
  vi.setSystemTime(seconds * 1000);
}

function usedNonces() {
  return env.USED_NONCES.getByName(crypto.randomUUID());
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  setClock(NOW_SECONDS);
});
afterEach(() => {
  vi.useRealTimers();
});

it("takes each nonce once", async () => {
  const nonces = usedNonces();
  expect(await nonces.use("a", EXPIRES_AT)).toBe(true);
  expect(await nonces.use("a", EXPIRES_AT)).toBe(false);
  expect(await nonces.use("b", EXPIRES_AT)).toBe(true);
});

it("takes a nonce once when two requests bring it at the same time", async () => {
  const nonces = usedNonces();
  const answers = await Promise.all([nonces.use("a", EXPIRES_AT), nonces.use("a", EXPIRES_AT)]);
  expect(answers.filter(Boolean)).toHaveLength(1);
});

it("still knows a nonce in the last second of its challenge, and refuses it after that", async () => {
  const nonces = usedNonces();
  await nonces.use("a", EXPIRES_AT);
  setClock(EXPIRES_AT);
  expect(await nonces.use("a", EXPIRES_AT)).toBe(false);
  setClock(EXPIRES_AT + 1);
  expect(await nonces.use("a", EXPIRES_AT)).toBe(false);
});

it("deletes the nonces of expired challenges", async () => {
  const nonces = usedNonces();
  await nonces.use("old", EXPIRES_AT);
  setClock(EXPIRES_AT + 1);
  await nonces.use("new", EXPIRES_AT + 300);
  const kept = await runInDurableObject(nonces, (_instance, { storage }) =>
    storage.sql.exec("SELECT nonce FROM used_nonces").toArray(),
  );
  expect(kept).toEqual([{ nonce: "new" }]);
});
