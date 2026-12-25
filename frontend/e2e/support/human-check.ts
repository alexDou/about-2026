import { expect } from "@playwright/test";

/**
 * A challenge along the contract (`TChallengeResponse`): one the browser can really solve, as the
 * backend does not sign it here.
 */
export const CHALLENGE = {
  parameters: {
    algorithm: "PBKDF2/SHA-256",
    cost: 1,
    keyLength: 32,
    keyPrefix: "00",
    nonce: "00112233445566778899aabbccddeeff",
    salt: "ffeeddccbbaa99887766554433221100",
    expiresAt: 4_102_444_800,
  },
  signature: "e2e-stub-signature",
};

/** The payload holds the challenge it was given and the solution the browser found. */
export function expectSolved(altcha: string) {
  const payload = JSON.parse(Buffer.from(altcha, "base64").toString("utf8")) as {
    challenge: { parameters: unknown; signature: string };
    solution: { counter: number; derivedKey: string };
  };
  expect(payload.challenge).toEqual(CHALLENGE);
  expect(payload.solution.derivedKey.startsWith(CHALLENGE.parameters.keyPrefix)).toBe(true);
}
