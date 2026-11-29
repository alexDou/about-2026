import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A path, not a URL: jsdom replaces the global `URL`, which `node:fs` then rejects.
const CSS = readFileSync(join(import.meta.dirname, "../styles.module.css"), "utf8");

describe("TakeoverCards stylesheet", () => {
  it("is a grid of columns", () => {
    expect(CSS).toMatch(/\.takeover-cards\s*{[^}]*display:\s*grid/);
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
