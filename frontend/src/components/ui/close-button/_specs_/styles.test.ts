// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

/** The declarations of one rule, by its exact selector. */
const rule = (selector: string) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(/[.:]/g, "\\$&")}\\s*\\{([^}]*)\\}`))?.[1] ??
  "";

describe("close-button stylesheet", () => {
  it("is as big as the global close-button size token, which keeps the 24px WCAG 2.5.8 target", () => {
    expect(rule(".close-button")).toMatch(/width:\s*var\(--close-button-size\)/);
    expect(rule(".close-button")).toMatch(/height:\s*var\(--close-button-size\)/);
  });

  it("has no background of its own: the SVG paints it", () => {
    expect(rule(".close-button")).toMatch(/background:\s*transparent/);
    expect(rule(".close-button")).toMatch(/border:\s*0/);
  });

  it("leaves the circle transparent, whatever the tone", () => {
    expect(rule(".close-button__fill")).toMatch(/fill:\s*transparent/);
    expect(css).not.toMatch(/--close-button-fill/);
  });

  it("draws the rings and the (x) from --close-button-ink, the text colour by default", () => {
    for (const part of [".close-button__ring", ".close-button__cross"])
      expect(rule(part)).toMatch(/stroke:\s*var\(--close-button-ink,\s*currentColor\)/);
    expect(rule(".close-button__cross")).toMatch(/stroke-linecap:\s*round/);
  });

  it("shows keyboard focus as an outline in the text colour, outside the circle", () => {
    expect(rule(".close-button:focus-visible")).toMatch(/outline:[^;]*currentColor/);
    expect(rule(".close-button:focus-visible")).toMatch(/outline-offset:/);
  });

  it.each([
    ["ink", "--text-on-dark"],
    ["mist", "--text-on-light"],
    ["teal", "--text-on-light"],
    ["blue", "--text-on-light"],
    ["green", "--text-on-light"],
  ])("draws the rings and (x) of the %s tone in its Panel's text colour, %s", (tone, ink) => {
    expect(rule(`.close-button--${tone}`)).toMatch(
      new RegExp(`--close-button-ink:\\s*var\\(${ink}\\)`),
    );
  });
});
