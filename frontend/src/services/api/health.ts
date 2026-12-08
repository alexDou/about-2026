import { getJson } from "./client";
import type { THealthResponse } from "./types";

export function fetchHealth(signal?: AbortSignal): Promise<THealthResponse> {
  return getJson<THealthResponse>("/health", { signal });
}
