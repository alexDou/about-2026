import { describe, expect, it } from "vitest";
import { reshuffled } from "../utils";

/** A random source that plays back the given numbers, in turn. */
const playback = (...values: number[]) => {
  let next = 0;
  return () => values[next++ % values.length]!;
};

describe("reshuffled", () => {
  const LIST = ["a", "b", "c", "d", "e"] as const;

  it("keeps every item, once", () => {
    expect(reshuffled(LIST, [...LIST], Math.random).toSorted()).toEqual([...LIST]);
  });

  it("gives an order other than the current one", () => {
    // 0.99 on every draw keeps the order it is given: the result must still differ.
    expect(reshuffled(LIST, [...LIST], playback(0.99))).not.toEqual([...LIST]);
  });

  it("keeps the random order it dealt when that one differs", () => {
    expect(reshuffled(LIST, [...LIST], playback(0))).toEqual(["b", "c", "d", "e", "a"]);
  });

  it("changes the order of a list of two", () => {
    expect(reshuffled(["a", "b"], ["a", "b"], playback(0.99))).toEqual(["b", "a"]);
  });

  it("leaves a list of one as it is", () => {
    expect(reshuffled(["a"], ["a"], Math.random)).toEqual(["a"]);
  });
});
