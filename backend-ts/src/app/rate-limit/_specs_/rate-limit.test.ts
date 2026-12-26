// The limiter against a mocked Durable Object and clock.

import { beforeEach, expect, it, vi } from "vitest";
import { createRateLimit } from "../rate-limit";
import type { TTakeRequest } from "../types";

const NOW = new Date("2026-11-20T13:05:00Z");
const LIMITS = {
  visitor: { max: 5, windowMs: 1000 },
  site: { max: 100, windowMs: 2000 },
} as const;
const IP = "203.0.113.7";

const take = vi.fn<TTakeRequest>();
const rateLimit = createRateLimit({ area: "contact", limits: LIMITS, take, now: () => NOW });

beforeEach(() => {
  take.mockReset().mockResolvedValue(true);
});

function from(ip?: string): Request {
  return new Request("https://site.example/api/contact", {
    headers: ip === undefined ? {} : { "cf-connecting-ip": ip },
  });
}

/** The names of the objects that were asked, in order. */
async function askedFor(request: Request): Promise<string[]> {
  take.mockClear();
  await rateLimit.findReached(request);
  return take.mock.calls.map(([name]) => name);
}

it("finds no limit reached while both take the request", async () => {
  expect(await rateLimit.findReached(from(IP))).toBeNull();
  expect(take.mock.calls).toEqual([
    [expect.stringMatching(/^contact:visitor:[0-9a-f]{64}$/u), NOW.getTime(), LIMITS.visitor],
    ["contact:site", NOW.getTime(), LIMITS.site],
  ]);
});

it("names the Visitor's limit, and does not count the request for the site", async () => {
  take.mockResolvedValueOnce(false);
  expect(await rateLimit.findReached(from(IP))).toBe("visitor");
  expect(take).toHaveBeenCalledOnce();
});

it("names the site's limit", async () => {
  take.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
  expect(await rateLimit.findReached(from(IP))).toBe("site");
});

it("has one object per IP address, whose name does not hold the address", async () => {
  const [first = ""] = await askedFor(from(IP));
  const [again] = await askedFor(from(IP));
  const [other] = await askedFor(from("203.0.113.8"));
  expect(again).toBe(first);
  expect(other).not.toBe(first);
  expect(first).not.toContain(IP);
});

it("reads the address from CF-Connecting-IP only", async () => {
  const request = from(IP);
  request.headers.set("x-forwarded-for", "198.51.100.1");
  expect(await askedFor(request)).toEqual(await askedFor(from(IP)));
});

it("limits requests without an address together", async () => {
  const [name] = await askedFor(from());
  expect(name).toMatch(/^contact:visitor:[0-9a-f]{64}$/u);
  expect((await askedFor(from()))[0]).toBe(name);
});
