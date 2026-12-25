import type { TChallengeResponse } from "../api";
import { MAX_WORKERS, SOLVING_TIMEOUT_MS } from "./config";

const createWorker = () =>
  new Worker(new URL("altcha/workers/pbkdf2", import.meta.url), { type: "module" });

/**
 * Solves an ALTCHA challenge in the background, with nothing to see or do for the Visitor, and
 * gives the payload the backend checks: what the `altcha` widget sends too. The solver is its own
 * chunk, loaded with the first challenge. It knows PBKDF2 only, the backend's algorithm.
 */
export async function solveChallenge(challenge: TChallengeResponse): Promise<string> {
  const { solveChallengeWorkers } = await import("altcha/lib");
  const solution = await solveChallengeWorkers({
    challenge,
    concurrency: Math.min(navigator.hardwareConcurrency, MAX_WORKERS),
    createWorker,
    timeout: SOLVING_TIMEOUT_MS,
  });
  if (!solution) throw new Error("The human check found no solution");
  return btoa(JSON.stringify({ challenge, solution }));
}
