import { solveChallengeWorkers } from "altcha/lib";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TChallengeResponse } from "@/services/api";
import { solveChallenge } from "..";

// jsdom has no workers: the solving itself runs in the browser scenarios.
vi.mock("altcha/lib", () => ({ solveChallengeWorkers: vi.fn<typeof solveChallengeWorkers>() }));
const solveMock = vi.mocked(solveChallengeWorkers);

const CHALLENGE: TChallengeResponse = {
  parameters: {
    algorithm: "PBKDF2/SHA-256",
    cost: 5000,
    keyLength: 32,
    keyPrefix: "00",
    nonce: "359789ddd71a7f311103bab530dfe498",
    salt: "efa12180eee8848e8cd0af47bf12c4b0",
    expiresAt: 1795179859,
  },
  signature: "c6ab2614258fd40c2b41339078d1742fc641f91c581e63f2ed2dabf2f1bf7a1e",
};

afterEach(() => vi.clearAllMocks());

describe("solveChallenge", () => {
  it("gives the payload the backend checks: the challenge and its solution, in base64", async () => {
    const solution = { counter: 7, derivedKey: "00ab" };
    solveMock.mockResolvedValue(solution);
    const payload = await solveChallenge(CHALLENGE);
    expect(JSON.parse(atob(payload))).toEqual({ challenge: CHALLENGE, solution });
  });

  it("throws when no solution is found", async () => {
    solveMock.mockResolvedValue(null);
    await expect(solveChallenge(CHALLENGE)).rejects.toThrow("no solution");
  });
});
