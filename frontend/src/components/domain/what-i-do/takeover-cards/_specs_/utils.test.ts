import { describe, expect, it } from "vitest";
import { shuffled } from "../utils";

/** A random source that plays back the given numbers, in turn. */
const playback = (...values: number[]) => {
  let next = 0;
  return () => values[next++ % values.length]!;
};

describe("shuffled", () => {
  const LIST = ["a", "b", "c", "d", "e"] as const;

  it("keeps every item, once", () => {
    expect(shuffled(LIST, Math.random).toSorted()).toEqual([...LIST]);
  });

  it("leaves the list it is given as it was", () => {
    const list = [...LIST];
    shuffled(list, playback(0));
    expect(list).toEqual([...LIST]);
  });

  it("deals the order the random source picks (Fisher–Yates, from the end)", () => {
    // Each step swaps the last unplaced item with the one the source picks among the unplaced.
    expect(shuffled(LIST, playback(0))).toEqual(["b", "c", "d", "e", "a"]);
    expect(shuffled(LIST, playback(0.99))).toEqual([...LIST]);
  });

  it("gives other orders for other random numbers", () => {
    expect(shuffled(LIST, playback(0))).not.toEqual(shuffled(LIST, playback(0.5)));
  });
});
