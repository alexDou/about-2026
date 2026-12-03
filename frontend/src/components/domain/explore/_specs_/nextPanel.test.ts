import { describe, expect, it } from "vitest";
import { nextPanel } from "../utils";

describe("nextPanel", () => {
  it.each([
    ["about", "whatIDo"],
    ["whatIDo", "skills"],
    ["skills", "chatWithMe"],
    ["chatWithMe", "contact"],
    ["contact", "about"],
  ] as const)("follows %s with %s, in Explore order, wrapping around", (panel, next) => {
    expect(nextPanel(panel)).toBe(next);
  });
});
