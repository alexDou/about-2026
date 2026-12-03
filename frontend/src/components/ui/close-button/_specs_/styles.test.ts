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

  it("fills the circle from --close-button-fill, transparent by default", () => {
    expect(rule(".close-button__fill")).toMatch(
      /fill:\s*var\(--close-button-fill,\s*transparent\)/,
    );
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
    ["ink", "--panel-about", "--text-on-dark"],
    ["mist", "--panel-what-i-do", "--text-on-light"],
    ["teal", "--panel-skills", "--text-on-light"],
    ["blue", "--panel-chat", "--text-on-light"],
    ["green", "--panel-contact", "--text-on-light"],
  ])("paints the %s tone as its Panel: %s inside, %s for the rings and (x)", (tone, fill, ink) => {
    const declarations = rule(`.close-button--${tone}`);
    expect(declarations).toMatch(new RegExp(`--close-button-fill:\\s*var\\(${fill}\\)`));
    expect(declarations).toMatch(new RegExp(`--close-button-ink:\\s*var\\(${ink}\\)`));
  });
});
