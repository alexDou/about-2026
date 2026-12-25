// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

describe("starter-questions stylesheet", () => {
  it("sets the questions in a row from the left that wraps, with a gap, the separators on the midline", () => {
    expect(css).not.toMatch(/justify-content/);
    expect(css).toMatch(/\.starter-questions\s*\{[^}]*align-items:\s*center/);
    expect(css).toMatch(/\.starter-questions\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(css).toMatch(/\.starter-questions\s*\{[^}]*gap:/);
  });

  it("is italic text without a button's frame or an underline", () => {
    const question = css.match(/\.starter-questions__question\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(css).not.toMatch(/text-decoration/);
    expect(question).toMatch(/font-style:\s*italic/);
    expect(question).toMatch(/border:\s*0/);
    expect(question).toMatch(/background:\s*none/);
  });

  it("shows the keyboard focus", () => {
    expect(css).toMatch(/\.starter-questions__question:focus-visible\s*\{[^}]*outline:/);
  });

  it("takes every colour from the palette", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
