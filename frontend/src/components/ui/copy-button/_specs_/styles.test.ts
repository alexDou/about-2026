import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

const rule = (selector: string) => {
  const match = new RegExp(`${selector.replaceAll(".", "\\.")}\\s*{([^}]*)}`).exec(css);
  expect(match, `a rule for ${selector}`).not.toBeNull();
  return match![1]!;
};

describe("CopyButton stylesheet", () => {
  it("makes the button as tall as the row's other controls, with rounded ends", () => {
    expect(rule(".copy-button__button")).toMatch(/height:\s*var\(--control-height\)/);
    expect(rule(".copy-button__button")).toMatch(/border-radius:/);
  });

  it("sits on the page's own colour, with dark text and an About-coloured border", () => {
    const button = rule(".copy-button__button");
    expect(button).toMatch(/background(-color)?:\s*var\(--copy-button-background\)/);
    expect(button).toMatch(/color:\s*var\(--text-on-light\)/);
    expect(button).toMatch(/border:\s*\S+ solid var\(--panel-about\)/);
  });

  it("takes the colour of Skills and of What I do from their Panels", () => {
    expect(rule(".copy-button--skills")).toMatch(
      /--copy-button-background:\s*var\(--panel-skills\)/,
    );
    expect(rule(".copy-button--what-i-do")).toMatch(
      /--copy-button-background:\s*var\(--panel-what-i-do\)/,
    );
  });

  it("is a darker colour on hover, reached with a short transition", () => {
    expect(rule(".copy-button__button:hover")).toMatch(
      /background(-color)?:\s*var\(--copy-button-hover\)/,
    );
    expect(rule(".copy-button")).toMatch(/--copy-button-hover:\s*color-mix\(.*black/);
    expect(rule(".copy-button__button")).toMatch(/transition:\s*background-color/);
  });

  it("sets a font size of its own", () => {
    expect(rule(".copy-button__button")).toMatch(/font-size:\s*\S+/);
  });

  it("lays the status and the button out in a flex row with a gap", () => {
    expect(rule(".copy-button")).toMatch(/display:\s*flex/);
    expect(rule(".copy-button")).toMatch(/gap:/);
  });
});
