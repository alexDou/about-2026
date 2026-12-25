import { getJson } from "./client";
import { HEALTH_PATH } from "./config";
import type { THealthResponse } from "./types";

export function fetchHealth(signal?: AbortSignal): Promise<THealthResponse> {
  return getJson<THealthResponse>(HEALTH_PATH, { signal });
}
