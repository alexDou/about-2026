// `/api/contact` through the route table, with the mailer and the human check mocked.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHALLENGE,
  NOW,
  get,
  mockDependencies,
  mockHumanCheck,
  mockRateLimit,
  post,
} from "@/app/_specs_/mocks";
import { dispatch } from "@/app/routes";
import type { TMailer } from "../types";

const VALID = { name: "Ada Lovelace", company: "Analytical Engines", altcha: "payload" };

const mailer = { send: vi.fn<TMailer["send"]>() };

beforeEach(() => {
  mailer.send.mockReset().mockResolvedValue(true);
  vi.spyOn(console, "warn").mockReturnValue();
});
afterEach(() => vi.restoreAllMocks());

async function submit(body: unknown, humanCheck = mockHumanCheck()): Promise<Response> {
  return dispatch(post("/api/contact", body), mockDependencies({ mailer, humanCheck }));
}

describe("a valid request", () => {
  it("answers 204 with no body once the email is sent", async () => {
    const response = await submit({ ...VALID, contact: "ada@example.com" });
    expect(response.status).toBe(204);
    expect(response.body).toBeNull();
  });

  it("gives the mailer the cleaned fields and the time", async () => {
    await submit({ ...VALID, name: "  Ada\nLovelace  ", position: "   " });
    expect(mailer.send).toHaveBeenCalledExactlyOnceWith(VALID, NOW);
  });

  it("answers 502 when the email cannot be sent", async () => {
    mailer.send.mockResolvedValue(false);
    const response = await submit(VALID);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ detail: "Email not sent" });
  });
});

describe("invalid fields", () => {
  it.each([
    [{ name: "" }, "name", "required"],
    [{ name: "x".repeat(81) }, "name", "tooLong"],
    [{ name: 7 }, "name", "required"],
    [{ name: undefined }, "name", "required"],
    [{ company: "x".repeat(101) }, "company", "tooLong"],
    [{ position: "x".repeat(121) }, "position", "tooLong"],
    [{ contact: null }, "contact", "required"],
    [{ website: 7 }, "website", "required"],
  ])("answers 422 to %j", async (broken, field, error) => {
    const response = await submit({ ...VALID, ...broken });
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ detail: "Invalid fields", fields: [{ field, error }] });
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it("names every broken field once, in the order of the form", async () => {
    const broken = { name: "", company: "x".repeat(101), contact: "x".repeat(201) };
    expect(await (await submit({ ...VALID, ...broken })).json()).toMatchObject({
      fields: [
        { field: "name", error: "required" },
        { field: "company", error: "tooLong" },
        { field: "contact", error: "tooLong" },
      ],
    });
  });
});

describe("the human check", () => {
  it("gets the widget's payload", async () => {
    const humanCheck = mockHumanCheck();
    await submit(VALID, humanCheck);
    expect(humanCheck.verify).toHaveBeenCalledExactlyOnceWith("payload");
  });

  it("answers 400 before the fields are checked, so a bot learns no field rule", async () => {
    const response = await submit({ ...VALID, name: "" }, mockHumanCheck({ passes: false }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ detail: "Human check failed" });
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it.each([undefined, null, "", "   ", 7, "x".repeat(2049)])(
    "answers 400 to the payload %j without looking at it",
    async (altcha) => {
      const humanCheck = mockHumanCheck();
      expect((await submit({ ...VALID, altcha }, humanCheck)).status).toBe(400);
      expect(humanCheck.verify).not.toHaveBeenCalled();
    },
  );

  it.each(["", "not json", "[]", "null"])("answers 400 to the body %j", async (body) => {
    expect((await submit(body)).status).toBe(400);
    expect(mailer.send).not.toHaveBeenCalled();
  });
});

describe("the rate limit", () => {
  it.each(["visitor", "site"] as const)(
    "answers 429 when the limit of the %s is reached, before the human check",
    async (reached) => {
      const humanCheck = mockHumanCheck();
      const contactRateLimit = mockRateLimit(reached);
      const response = await dispatch(
        post("/api/contact", VALID),
        mockDependencies({ mailer, humanCheck, contactRateLimit }),
      );
      expect(response.status).toBe(429);
      expect(await response.json()).toEqual({ detail: "Limit reached" });
      expect(humanCheck.verify).not.toHaveBeenCalled();
      expect(mailer.send).not.toHaveBeenCalled();
    },
  );

  it("gets the request, for its address", async () => {
    const contactRateLimit = mockRateLimit();
    const request = post("/api/contact", VALID);
    await dispatch(request, mockDependencies({ mailer, contactRateLimit }));
    expect(contactRateLimit.findReached).toHaveBeenCalledExactlyOnceWith(request);
  });

  it("does not count a bot in the honeypot", async () => {
    const contactRateLimit = mockRateLimit("site");
    const body = { ...VALID, website: "https://spam.example" };
    const response = await dispatch(
      post("/api/contact", body),
      mockDependencies({ mailer, contactRateLimit }),
    );
    expect(response.status).toBe(204);
    expect(contactRateLimit.findReached).not.toHaveBeenCalled();
  });
});

describe("the honeypot", () => {
  it("answers a silent 204 when it is filled, before anything else is checked", async () => {
    const humanCheck = mockHumanCheck({ passes: false });
    const response = await submit({ name: "", website: "https://spam.example" }, humanCheck);
    expect(response.status).toBe(204);
    expect(response.body).toBeNull();
    expect(humanCheck.verify).not.toHaveBeenCalled();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it.each(["", "   ", "\n"])("lets a request with %j in it through", async (website) => {
    expect((await submit({ ...VALID, website })).status).toBe(204);
    expect(mailer.send).toHaveBeenCalledOnce();
  });
});

it("hands out the human check's challenge, never cached", async () => {
  const response = await dispatch(get("/api/contact/challenge"), mockDependencies());
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual(CHALLENGE);
});
