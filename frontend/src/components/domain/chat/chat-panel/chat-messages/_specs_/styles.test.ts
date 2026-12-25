// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../styles.module.css", import.meta.url), "utf8");

describe("chat-messages stylesheet", () => {
  it("puts the Agent's messages left and the Visitor's right", () => {
    expect(css).toMatch(/\.chat-messages__message--agent\s*\{[^}]*align-self:\s*flex-start/);
    expect(css).toMatch(/\.chat-messages__message--visitor\s*\{[^}]*align-self:\s*flex-end/);
  });

  it("shows a message's own line breaks", () => {
    expect(css).toMatch(/\.chat-messages__text\s*\{[^}]*white-space:\s*pre-wrap/);
  });

  it("takes every colour from the palette", () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
