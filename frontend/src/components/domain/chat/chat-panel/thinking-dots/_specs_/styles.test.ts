// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");
const motion = css.indexOf("@media (prefers-reduced-motion: no-preference)");

describe("thinking-dots stylesheet", () => {
  it("moves the dots only for a Visitor who accepts motion", () => {
    expect(motion).toBeGreaterThan(-1);
    expect(css.slice(0, motion)).not.toMatch(/animation/);
    expect(css.slice(motion)).toMatch(/animation:[^;]*infinite/);
  });
});
