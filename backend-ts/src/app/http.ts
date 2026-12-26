/** Every error answers `{"detail": ...}` with a stable, static message. */
export function errorResponse(
  status: number,
  detail: string,
  headers?: Readonly<Record<string, string>>,
): Response {
  return Response.json({ detail }, { status, headers });
}

/** The value of a JSON body, or undefined when it is not JSON in valid UTF-8. */
export async function readJson(request: Request): Promise<unknown> {
  const body = await request.arrayBuffer();
  try {
    // `request.text()` would repair broken bytes and let them through.
    return parseJson(new TextDecoder("utf-8", { fatal: true }).decode(body));
  } catch {
    return undefined;
  }
}

/** The value a JSON text holds, or undefined when it is not JSON or holds half a character. */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text, refuseHalfCharacters);
  } catch {
    return undefined;
  }
}

/** JSON can escape half of a surrogate pair (`"\ud800"`), which cannot be sent on as UTF-8. */
function refuseHalfCharacters(_key: string, value: unknown): unknown {
  if (typeof value === "string" && !value.isWellFormed()) {
    throw new TypeError("Half a character");
  }
  return value;
}
