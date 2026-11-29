import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

describe("TakeoverCardBody stylesheet", () => {
  it("leaves room for the pin: the text's first lines wrap around a float on the right", () => {
    expect(css).toMatch(/\.takeover-card-body::before\s*{[^}]*float:\s*right/);
  });
});
