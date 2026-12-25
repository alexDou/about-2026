// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

describe("chat-input stylesheet", () => {
  it("shows the keyboard focus on the text area", () => {
    expect(css).toMatch(/\.chat-input__text:focus-visible\s*\{[^}]*outline:/);
  });

  it("takes every colour from the palette", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
