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
  it("lays the status and the button out in a flex row with a gap", () => {
    expect(rule(".copy-button")).toMatch(/display:\s*flex/);
    expect(rule(".copy-button")).toMatch(/gap:/);
  });
});
