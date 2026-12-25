import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

const rule = (selector: string) => {
  const match = new RegExp(`${selector.replaceAll(".", "\\.")}\\s*{([^}]*)}`).exec(css);
  expect(match, `a rule for ${selector}`).not.toBeNull();
  return match![1]!;
};

describe("ActionButton stylesheet", () => {
  it("makes the button as tall as the row's other controls, with rounded ends", () => {
    expect(rule(".action-button")).toMatch(/height:\s*var\(--control-height\)/);
    expect(rule(".action-button")).toMatch(/border-radius:/);
  });

  it("sits on the page's own colour, with dark text and an About-coloured border", () => {
    const button = rule(".action-button");
    expect(button).toMatch(/background(-color)?:\s*var\(--action-button-background\)/);
    expect(button).toMatch(/color:\s*var\(--text-on-light\)/);
    expect(button).toMatch(/border:\s*\S+ solid var\(--panel-about\)/);
  });

  it("takes the colour of Skills and of What I do from their Panels", () => {
    expect(rule(".action-button--skills")).toMatch(
      /--action-button-background:\s*var\(--panel-skills\)/,
    );
    expect(rule(".action-button--what-i-do")).toMatch(
      /--action-button-background:\s*var\(--panel-what-i-do\)/,
    );
  });

  it("is light text on the About colour on Chat", () => {
    const chat = rule(".action-button--chat");
    expect(chat).toMatch(/--action-button-background:\s*var\(--panel-about\)/);
    expect(chat).toMatch(/[^-]color:\s*var\(--panel-what-i-do\)/);
  });

  it("is a darker colour on hover, reached with a short transition", () => {
    expect(rule(".action-button:hover")).toMatch(
      /background(-color)?:\s*var\(--action-button-hover\)/,
    );
    expect(rule(".action-button")).toMatch(/--action-button-hover:\s*color-mix\(.*black/);
    expect(rule(".action-button")).toMatch(/transition:\s*background-color/);
  });

  it("sets a font size of its own and shows its focus", () => {
    expect(rule(".action-button")).toMatch(/font-size:\s*\S+/);
    expect(rule(".action-button:focus-visible")).toMatch(/outline:/);
  });
});
