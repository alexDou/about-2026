// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

/** The declarations of one rule, by its exact selector (the first such rule). */
const rule = (selector: string) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

describe("chat-panel stylesheet", () => {
  it("puts dark text on the light surface, not on the Panel's blue", () => {
    expect(rule(".chat-panel")).toMatch(/background:\s*var\(--panel-what-i-do\)/);
    expect(rule(".chat-panel")).toMatch(/color:\s*var\(--text-on-light\)/);
  });

  it("keeps the input at the bottom, on a surface the messages do not show through", () => {
    const bar = rule(".chat-panel__input");
    expect(bar).toMatch(/position:\s*sticky/);
    expect(bar).toMatch(/bottom:\s*0/);
    expect(bar).toMatch(/background:\s*var\(--panel-what-i-do\)/);
  });

  it("takes every colour from the palette", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
