import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A path, not a URL: jsdom replaces the global `URL`, which `node:fs` then rejects.
const CSS = readFileSync(join(import.meta.dirname, "../styles.module.css"), "utf8");

const rule = (selector: string) => {
  const match = new RegExp(`${selector.replaceAll(".", "\\.")}\\s*{([^}]*)}`).exec(CSS);
  expect(match, `a rule for ${selector}`).not.toBeNull();
  return match![1]!;
};

describe("TakeoverBoard stylesheet", () => {
  it("is a grid of centred columns with a gap, the columns the cards sit in", () => {
    const board = rule(".takeover-board");
    expect(board).toMatch(/display:\s*grid/);
    expect(board).toMatch(/grid-template-columns:\s*repeat\(auto-fill/);
    expect(board).toMatch(/justify-content:\s*center/);
    expect(board).toMatch(/gap:/);
  });

  it("stretches the controls over all the columns, so they end where the cards end", () => {
    expect(rule(".takeover-board__controls")).toMatch(/grid-column:\s*1\s*\/\s*-1/);
  });

  it("puts Shuffle and Copy takeovers at the two ends of the controls, in a flex row", () => {
    const controls = rule(".takeover-board__controls");
    expect(controls).toMatch(/display:\s*flex/);
    expect(controls).toMatch(/justify-content:\s*space-between/);
  });
});
