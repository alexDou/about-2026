import { describe, expect, it } from "vitest";
import { clickPointerType } from "../utils";

describe("clickPointerType", () => {
  it("is the click's own pointer type where the browser gives one", () => {
    expect(clickPointerType({ pointerType: "touch", detail: 1 }, "mouse")).toBe("touch");
    expect(clickPointerType({ pointerType: "mouse", detail: 1 }, "touch")).toBe("mouse");
  });

  it("is empty for a click that has an empty pointer type: a keyboard's or a screen reader's", () => {
    expect(clickPointerType({ pointerType: "", detail: 0 }, "mouse")).toBe("");
  });

  it("is the last pointerdown's type where the click has none (Safari)", () => {
    expect(clickPointerType({ detail: 1 }, "touch")).toBe("touch");
    expect(clickPointerType({ detail: 2 }, "mouse")).toBe("mouse");
  });

  it("is empty where the click has none and was not made by a pointer (detail 0)", () => {
    expect(clickPointerType({ detail: 0 }, "mouse")).toBe("");
  });
});
