import { describe, expect, it } from "vitest";
import { dispatch } from "@/app/routes";
import { get, mockDependencies } from "./mocks";

async function call(method: string, path: string): Promise<Response> {
  return dispatch(new Request(get(path), { method }), mockDependencies());
}

describe("the route table", () => {
  it("answers health with ok, as JSON", async () => {
    const response = await call("GET", "/api/health");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json");
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("matches the path whatever the query says", async () => {
    expect((await call("GET", "/api/health?x=1")).status).toBe(200);
  });

  it.each(["/api/nope", "/health", "/api/health/", "/constructor", "/"])(
    "answers 404 to the unknown path %s",
    async (path) => {
      const response = await call("GET", path);
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ detail: "Not Found" });
    },
  );

  it.each([
    ["POST", "/api/health", "GET"],
    ["POST", "/api/contact/challenge", "GET"],
    ["GET", "/api/contact", "POST"],
    ["PUT", "/api/chat/challenge", "GET"],
    ["PUT", "/api/chat", "POST"],
  ])("answers 405 to %s %s and allows %s", async (method, path, allow) => {
    const response = await call(method, path);
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe(allow);
    expect(await response.json()).toEqual({ detail: "Method Not Allowed" });
  });
});
