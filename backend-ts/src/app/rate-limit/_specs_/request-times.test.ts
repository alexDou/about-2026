// The Durable Object with its real SQL storage. Each test has an object of its own.

import { runInDurableObject } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { expect, it } from "vitest";

const NOW = 1_795_000_000_000;
const WINDOW = { max: 2, windowMs: 60_000 };

function requestTimes() {
  return env.REQUEST_TIMES.getByName(crypto.randomUUID());
}

async function storedTimes(times: ReturnType<typeof requestTimes>) {
  return runInDurableObject(times, (_instance, { storage }) =>
    storage.sql
      .exec("SELECT requested_at FROM request_times ORDER BY requested_at")
      .toArray()
      .map((row) => row["requested_at"]),
  );
}

it("takes requests up to the most a window allows", async () => {
  const times = requestTimes();
  expect(await times.take(NOW, WINDOW)).toBe(true);
  expect(await times.take(NOW, WINDOW)).toBe(true);
  expect(await times.take(NOW, WINDOW)).toBe(false);
});

it("takes no more than that when they come at the same time", async () => {
  const times = requestTimes();
  const answers = await Promise.all([1, 2, 3, 4].map(async () => times.take(NOW, WINDOW)));
  expect(answers.filter(Boolean)).toHaveLength(2);
});

it("takes a request again once the oldest one has left the window", async () => {
  const times = requestTimes();
  await times.take(NOW, WINDOW);
  await times.take(NOW + 10_000, WINDOW);
  expect(await times.take(NOW + 59_999, WINDOW)).toBe(false);
  expect(await times.take(NOW + 60_000, WINDOW)).toBe(true);
  expect(await times.take(NOW + 60_000, WINDOW)).toBe(false);
});

it("does not count a refused request, so trying again does not prolong the wait", async () => {
  const times = requestTimes();
  await times.take(NOW, WINDOW);
  await times.take(NOW, WINDOW);
  await times.take(NOW + 30_000, WINDOW);
  expect(await storedTimes(times)).toEqual([NOW, NOW]);
});

it("deletes the times that have left the window", async () => {
  const times = requestTimes();
  await times.take(NOW, WINDOW);
  await times.take(NOW + 60_000, WINDOW);
  expect(await storedTimes(times)).toEqual([NOW + 60_000]);
});

it("counts apart from every other object", async () => {
  const full = requestTimes();
  await full.take(NOW, { ...WINDOW, max: 1 });
  expect(await requestTimes().take(NOW, { ...WINDOW, max: 1 })).toBe(true);
});
