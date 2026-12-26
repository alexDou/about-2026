// The human check against the `altcha-lib` solver: a payload it solved passes once, a changed, expired
// or malformed one does not.

import { solveChallenge } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { describe, expect, it, vi } from "vitest";
import { createHumanCheck } from "@/app/human-check";
import { CHALLENGE_LIFETIME_SECONDS, COST, KEY_PREFIX } from "../config";
import type { THumanCheckSettings } from "../types";

const KEY = "test-hmac-key";

function mockUseNonce(isFirstUse = true) {
  return vi.fn<THumanCheckSettings["useNonce"]>(async () => isFirstUse);
}

function check({ hmacKey = KEY, now = () => new Date(), useNonce = mockUseNonce() } = {}) {
  return createHumanCheck({ hmacKey, now, useNonce });
}

/** What the widget sends back: the challenge as handed out, plus the library's solution. */
async function solve(humanCheck = check()) {
  const challenge = await humanCheck.createChallenge();
  const solution = await solveChallenge({ challenge, deriveKey });
  if (!solution) {
    throw new Error("The library did not solve the challenge");
  }
  return { challenge, solution };
}

function encode(payload: unknown): string {
  return btoa(JSON.stringify(payload));
}

describe("createChallenge", () => {
  it("gives the contract's fields and an expiry", async () => {
    const now = new Date("2026-11-20T13:05:00.900Z");
    const { parameters, signature } = await check({ now: () => now }).createChallenge();
    expect(Object.keys(parameters).toSorted()).toEqual([
      "algorithm",
      "cost",
      "expiresAt",
      "keyLength",
      "keyPrefix",
      "nonce",
      "salt",
    ]);
    expect(signature).toMatch(/^[0-9a-f]{64}$/u);
    expect(parameters.expiresAt).toBe(
      Math.floor(now.getTime() / 1000) + CHALLENGE_LIFETIME_SECONDS,
    );
  });

  it("asks for the work that is configured", async () => {
    const { parameters } = await check().createChallenge();
    expect(parameters).toMatchObject({ cost: COST, keyPrefix: KEY_PREFIX });
  });

  it("is new every time", async () => {
    const [first, second] = await Promise.all([
      check().createChallenge(),
      check().createChallenge(),
    ]);
    expect(first.parameters.nonce).not.toBe(second.parameters.nonce);
    expect(first.signature).not.toBe(second.signature);
  });
});

describe("verify", () => {
  it("passes a payload the library solved", async () => {
    expect(await check().verify(encode(await solve()))).toBe(true);
  });

  it("uses up the challenge's nonce until the challenge expires", async () => {
    const useNonce = mockUseNonce();
    const payload = await solve();
    await check({ useNonce }).verify(encode(payload));
    const { nonce, expiresAt } = payload.challenge.parameters;
    expect(useNonce).toHaveBeenCalledExactlyOnceWith(nonce, expiresAt);
  });

  it("fails a solved payload whose nonce was used before", async () => {
    const useNonce = mockUseNonce(false);
    expect(await check({ useNonce }).verify(encode(await solve()))).toBe(false);
  });

  it("uses up no nonce for a payload that fails", async () => {
    const useNonce = mockUseNonce();
    const { challenge, solution } = await solve();
    const wrong = { challenge, solution: { ...solution, counter: solution.counter + 1 } };
    expect(await check({ useNonce }).verify(encode(wrong))).toBe(false);
    expect(useNonce).not.toHaveBeenCalled();
  });

  it("fails a payload signed with another key", async () => {
    const payload = await solve(check({ hmacKey: "another-key" }));
    expect(await check().verify(encode(payload))).toBe(false);
  });

  it("fails an expired challenge", async () => {
    const issued = Date.now() - (CHALLENGE_LIFETIME_SECONDS + 60) * 1000;
    const payload = await solve(check({ now: () => new Date(issued) }));
    expect(await check().verify(encode(payload))).toBe(false);
  });

  it("fails a changed cost before it costs a derivation", async () => {
    const { challenge, solution } = await solve();
    // More iterations than the Workers runtime allows: deriving a key with it would throw.
    const parameters = { ...challenge.parameters, cost: 10_000_000 };
    expect(
      await check().verify(encode({ challenge: { ...challenge, parameters }, solution })),
    ).toBe(false);
  });

  it("fails a changed signature, a missing one and a wrong solution", async () => {
    const { challenge, solution } = await solve();
    const { parameters } = challenge;
    const payloads = [
      { challenge: { parameters, signature: "0".repeat(64) }, solution },
      { challenge: { parameters }, solution },
      { challenge, solution: { ...solution, counter: solution.counter + 1 } },
    ];
    const verdicts = await Promise.all(payloads.map((payload) => check().verify(encode(payload))));
    expect(verdicts).toEqual([false, false, false]);
  });

  it.each([
    "",
    "not base64!",
    btoa("not json"),
    encode([]),
    encode("text"),
    encode(null),
    encode({}),
    encode({ challenge: 1, solution: 2 }),
    encode({ challenge: { parameters: [] }, solution: {} }),
  ])("fails the malformed payload %j", async (payload) => {
    expect(await check().verify(payload)).toBe(false);
  });
});

it("refuses a missing key where it is used, not when it is built", async () => {
  const humanCheck = check({ hmacKey: "" });
  await expect(humanCheck.createChallenge()).rejects.toThrow("ALTCHA_HMAC_KEY");
  await expect(humanCheck.verify("payload")).rejects.toThrow("ALTCHA_HMAC_KEY");
});
