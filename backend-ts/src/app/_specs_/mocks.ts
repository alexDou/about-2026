// What the handlers need from outside, mocked along its contracts.

import { vi } from "vitest";
import type { TChallenge, THumanCheck } from "@/app/human-check";
import type { TRateLimit } from "@/app/rate-limit";
import type { TDependencies } from "@/app/routes";

export const NOW = new Date("2026-11-20T13:05:00Z");
export const STATE_KEY = "test-key";

export const CHALLENGE: TChallenge = {
  parameters: {
    algorithm: "PBKDF2/SHA-256",
    cost: 1000,
    keyLength: 32,
    keyPrefix: "00",
    nonce: "a".repeat(32),
    salt: "b".repeat(32),
    expiresAt: 1_795_000_000,
  },
  signature: "c".repeat(64),
};

/** Judges every payload alike and hands out one fixed challenge. */
export function mockHumanCheck({ passes = true } = {}) {
  return {
    createChallenge: vi.fn<THumanCheck["createChallenge"]>(async () => CHALLENGE),
    verify: vi.fn<THumanCheck["verify"]>(async () => passes),
  };
}

/** Finds the same limit reached for every request, or none. */
export function mockRateLimit(reached: Awaited<ReturnType<TRateLimit["findReached"]>> = null) {
  return { findReached: vi.fn<TRateLimit["findReached"]>(async () => reached) };
}

/** The given dependencies, and a mock for every other one. */
export function mockDependencies(given: Partial<TDependencies> = {}): TDependencies {
  return {
    mailer: { send: async () => true },
    humanCheck: mockHumanCheck(),
    contactRateLimit: mockRateLimit(),
    agent: { ask: async () => null, wake: async () => undefined },
    chatStateKey: STATE_KEY,
    now: () => NOW,
    runInBackground: () => undefined,
    ...given,
  };
}

export function get(path: string): Request {
  return new Request(`https://site.example${path}`);
}

/** A string is sent as it is, anything else as JSON. */
export function post(path: string, body: unknown): Request {
  return new Request(`https://site.example${path}`, {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
