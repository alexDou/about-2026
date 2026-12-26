// Fixtures for backend-ts.yml, run with `opengrep test .opengrep/rules`.

const AGENT_URL = "https://agent.example/chat";

export async function contact(request: Request, dependencies: TDependencies): Promise<Response> {
  try {
    await store(await request.text());
  } catch (error) {
    if (error instanceof TypeError) {
      // ruleid: backend-ts-exception-text-in-response
      return errorResponse(400, error.message);
    }
    if (error instanceof RangeError) {
      // ruleid: backend-ts-exception-text-in-response
      return errorResponse(400, `bad range ${error}`);
    }
    if (error instanceof SyntaxError) {
      const detail = String(error);
      // ruleid: backend-ts-exception-text-in-response
      return Response.json({ detail }, { status: 400 });
    }
    if (error instanceof EvalError) {
      // ruleid: backend-ts-exception-text-in-response
      return new Response(error.stack, { status: 500 });
    }
    console.warn("Not stored", error);
    // ok: backend-ts-exception-text-in-response
    return errorResponse(500, "Request not stored");
  }
  // ok: backend-ts-exception-text-in-response
  return new Response(null, { status: 204 });
}

export async function chat(request: Request, dependencies: TDependencies): Promise<Response> {
  const body = await request.text();
  const { callback } = JSON.parse(body);
  // ok: backend-ts-request-data-in-outbound-url
  await fetch(AGENT_URL, { method: "POST", body });
  // ruleid: backend-ts-request-data-in-outbound-url
  await fetch(request.headers.get("x-callback"));
  // ruleid: backend-ts-request-data-in-outbound-url
  await fetch(`https://${new URL(request.url).host}/hook`);
  // ruleid: backend-ts-request-data-in-outbound-url
  await dependencies.agent.fetch(callback);
  return new Response(null, { status: 204 });
}

export function syncChat(request: Request): void {
  // ruleid: backend-ts-request-data-in-outbound-url
  void fetch(request.url);
}
