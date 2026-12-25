import { API_PREFIX, JSON_TYPE } from "./config";
import type { TErrorResponse } from "./types";

export class ApiError extends Error {
  readonly status: number;
  /** The `detail` of the error body, when the backend sent the contract's `{ detail }`. */
  readonly detail: string | undefined;
  /** The parsed JSON body of the error, or undefined when it had none. */
  readonly body: unknown;

  constructor(status: number, message: string, detail?: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.body = body;
  }
}

function isErrorResponse(body: unknown): body is TErrorResponse {
  return (
    typeof body === "object" && body !== null && typeof (body as TErrorResponse).detail === "string"
  );
}

async function apiError(response: Response, request: string): Promise<ApiError> {
  // A proxy or the platform may answer with HTML or nothing: then there is no detail to read.
  const body: unknown = await response.json().catch(() => undefined);
  const detail = isErrorResponse(body) ? body.detail : undefined;
  return new ApiError(response.status, `${request} -> ${response.status}`, detail, body);
}

/** Fetches JSON from the backend (`/api/*`, proxied to the Worker in dev). */
export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...init,
    headers: { Accept: JSON_TYPE, ...init?.headers },
  });
  if (!response.ok) throw await apiError(response, `GET ${API_PREFIX}${path}`);
  return (await response.json()) as T;
}

/** Posts `body` as JSON to the backend and gives the 2xx response, unread; throws `ApiError` otherwise. */
export async function openPost(path: string, body: unknown, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    ...init,
    method: "POST",
    headers: { Accept: JSON_TYPE, "Content-Type": JSON_TYPE, ...init?.headers },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await apiError(response, `POST ${API_PREFIX}${path}`);
  return response;
}

/** Posts `body` as JSON to the backend. Resolves on any 2xx; throws `ApiError` otherwise. */
export async function postJson(path: string, body: unknown, init?: RequestInit): Promise<void> {
  await openPost(path, body, init);
}
