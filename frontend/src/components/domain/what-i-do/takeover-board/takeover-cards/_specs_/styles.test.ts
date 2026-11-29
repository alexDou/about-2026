import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A path, not a URL: jsdom replaces the global `URL`, which `node:fs` then rejects.
const CSS = readFileSync(join(import.meta.dirname, "../styles.module.css"), "utf8");

describe("TakeoverCards stylesheet", () => {
  it("is a grid on the columns of the board's grid, over all of them", () => {
    const list = /\.takeover-cards\s*{([^}]*)}/.exec(CSS)![1]!;
    expect(list).toMatch(/display:\s*grid/);
    expect(list).toMatch(/grid-template-columns:\s*subgrid/);
    expect(list).toMatch(/grid-column:\s*1\s*\/\s*-1/);
    // A subgrid takes the column gap from its parent only: the rows need a gap of their own.
    expect(list).toMatch(/row-gap:\s*\S+/);
  });

  it("moves the cards of a new deal in a View Transition group, with a duration", () => {
    expect(CSS).toMatch(
      /::view-transition-group\(:global\(\.takeover-cards__card\)\)\s*{[^}]*animation-duration:\s*var\(--shuffle-move\)/,
    );
  });

  it("plays no animation of a card's transition under reduced motion", () => {
    const reduced = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    for (const part of ["group", "old", "new"]) {
      expect(reduced).toContain(`::view-transition-${part}(:global(.takeover-cards__card))`);
    }
    expect(reduced).toMatch(/animation:\s*none/);
  });
});
