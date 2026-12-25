import { describe, expect, it } from "vitest";
import { nearLimit } from "..";

describe("nearLimit", () => {
  it("holds only past 80% of the limit", () => {
    expect(nearLimit(800, 1000)).toBe(false);
    expect(nearLimit(801, 1000)).toBe(true);
    expect(nearLimit(1000, 1000)).toBe(true);
  });
});
