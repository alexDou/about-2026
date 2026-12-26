// The route table: every `/api` endpoint, matched on method and exact path.

import { type TChatDependencies, getChatChallenge, postMessage } from "@/app/chat";
import { type TContactDependencies, getContactChallenge, submitContact } from "@/app/contact";
import { errorResponse } from "@/app/http";
import { ROUTE_STATUS } from "./config";

/** What the handlers need from outside, handed over by the entry or a test. */
export type TDependencies = TContactDependencies & TChatDependencies;

type THandler = (request: Request, dependencies: TDependencies) => Response | Promise<Response>;
type TRoute = `${"GET" | "POST"} /api/${string}`;

const ROUTES: Readonly<Record<TRoute, THandler>> = {
  "GET /api/health": () => Response.json({ status: "ok" }),
  "GET /api/contact/challenge": getContactChallenge,
  "POST /api/contact": submitContact,
  "GET /api/chat/challenge": getChatChallenge,
  "POST /api/chat": postMessage,
};

const HANDLERS = new Map<string, THandler>(Object.entries(ROUTES));

function allowedMethods(path: string): string[] {
  return [...HANDLERS.keys()]
    .map((route) => route.split(" "))
    .filter(([, routePath]) => routePath === path)
    .map(([method = ""]) => method);
}

export async function dispatch(request: Request, dependencies: TDependencies): Promise<Response> {
  const { pathname } = new URL(request.url);
  const handler = HANDLERS.get(`${request.method} ${pathname}`);
  if (handler) {
    return handler(request, dependencies);
  }
  const allowed = allowedMethods(pathname);
  if (allowed.length > 0) {
    return errorResponse(ROUTE_STATUS.methodNotAllowed, "Method Not Allowed", {
      allow: allowed.join(", "),
    });
  }
  return errorResponse(ROUTE_STATUS.notFound, "Not Found");
}
