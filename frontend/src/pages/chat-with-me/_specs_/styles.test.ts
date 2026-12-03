// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

/** The declarations of one rule, by its exact selector. */
const rule = (selector: string) =>
  css.match(new RegExp(`(?:^|\\n)${selector.replace(".", "\\.")}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

describe("chat-with-me-page stylesheet", () => {
  it("has the standard side padding, which the Expanded panel's close button sits in", () => {
    expect(rule(".chat-with-me-page")).toMatch(/padding:\s*\S+ var\(--element-distance-standard\)/);
  });
});
