import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { TAKEOVER_CARD_TONES } from "../config";

const css = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");
/** The site's tokens, which some of the card's colours point at. */
const tokens = readFileSync(
  resolve(import.meta.dirname, "../../../../../../styles/tokens.css"),
  "utf8",
);

const REDUCED_MOTION = "@media (prefers-reduced-motion: reduce)";
const [base, reducedMotion] = css.replaceAll(/\/\*[\s\S]*?\*\//g, "").split(REDUCED_MOTION) as [
  string,
  string | undefined,
];

/**
 * The declarations of every rule in `source` whose selector list names `selector` exactly, joined;
 * `source` is the stylesheet outside the reduced-motion block unless given.
 */
const rule = (selector: string, source = base) => {
  const declarations = [...source.matchAll(/([^{}]+){([^{}]*)}/g)]
    .filter(([, selectors]) => selectors!.split(",").some((s) => s.trim() === selector))
    .map(([, , body]) => body)
    .join("\n");
  expect(declarations).not.toBe("");
  return declarations;
};

/** The value of a custom property declared in `declarations`, `var()`s resolved from the tokens. */
const property = (declarations: string, name: string): string => {
  const value = new RegExp(`${name}:\\s*([^;]+);`).exec(declarations)?.[1]?.trim();
  expect(value).toBeDefined();
  const reference = /^var\((--[\w-]+)\)$/.exec(value!);
  return reference ? property(tokens, reference[1]!) : value!;
};

/** WCAG 2 relative luminance of a `#rrggbb` colour. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

describe("TakeoverCard stylesheet", () => {
  const TONES = Object.values(TAKEOVER_CARD_TONES);

  it.each(TONES)("gives the %s group a front colour and a lighter back shade", (tone) => {
    const group = rule(`.takeover-card--${tone}`);
    const front = property(group, "--takeover-card-front");
    const back = property(group, "--takeover-card-back");
    expect(front).toMatch(/^#[0-9a-f]{6}$/);
    expect(back).toMatch(/^#[0-9a-f]{6}$/);
    expect(luminance(back)).toBeGreaterThan(luminance(front));
  });

  it.each(TONES)("keeps the %s group's text readable: 4.5:1 or better (WCAG AA)", (tone) => {
    const card = rule(".takeover-card");
    const group = rule(`.takeover-card--${tone}`);
    const front = contrast(
      property(card, "--takeover-card-front-text"),
      property(group, "--takeover-card-front"),
    );
    const back = contrast(
      property(card, "--takeover-card-back-text"),
      property(group, "--takeover-card-back"),
    );
    expect(front).toBeGreaterThanOrEqual(4.5);
    expect(back).toBeGreaterThanOrEqual(4.5);
  });

  it("paints each face in its colours", () => {
    expect(rule(".takeover-card__front")).toMatch(/background:\s*var\(--takeover-card-front\)/);
    expect(rule(".takeover-card__front")).toMatch(/color:\s*var\(--takeover-card-front-text\)/);
    expect(rule(".takeover-card__back")).toMatch(/background:\s*var\(--takeover-card-back\)/);
    expect(rule(".takeover-card__back")).toMatch(/color:\s*var\(--takeover-card-back-text\)/);
  });

  it("stacks both faces in one grid cell; the back also spans the row it grows into", () => {
    expect(rule(".takeover-card")).toMatch(/display:\s*grid/);
    expect(rule(".takeover-card__front")).toMatch(/grid-area:\s*1 \/ 1 \/ 2 \/ 2/);
    expect(rule(".takeover-card__back")).toMatch(/grid-area:\s*1 \/ 1 \/ 3 \/ 2/);
  });

  it("grows in height only while its back shows: the second row opens from 0fr to 1fr", () => {
    expect(rule(".takeover-card")).toMatch(/grid-template-rows:\s*\S+ 0fr/);
    expect(rule(".takeover-card--open")).toMatch(/grid-template-rows:\s*\S+ 1fr/);
    expect(rule(".takeover-card__back")).toMatch(/overflow:\s*hidden/);
  });

  it("centres the back's text vertically, and starts it at the top when it is taller", () => {
    expect(rule(".takeover-card__back")).toMatch(/display:\s*flex/);
    expect(rule(".takeover-card__back")).toMatch(/flex-direction:\s*column/);
    expect(rule(".takeover-card__back")).toMatch(/justify-content:\s*safe center/);
    expect(rule(".takeover-card__back")).toMatch(/text-align:\s*left/);
  });

  it("sets the group's name in the panel font, uppercase, top right; the title in the heading font", () => {
    const name = rule(".takeover-card__group");
    expect(name).toMatch(/font-family:\s*var\(--font-panel\)/);
    expect(name).toMatch(/text-transform:\s*uppercase/);
    expect(name).toMatch(/justify-self:\s*end/);
    expect(name).toMatch(/align-self:\s*start/);
    const title = rule(".takeover-card__title");
    expect(title).toMatch(/font-family:\s*var\(--font-heading\)/);
    expect(title).toMatch(/text-align:\s*center/);
    expect(rule(".takeover-card__back")).toMatch(/font-family:\s*var\(--font-site\)/);
  });

  it("turns: the open card shows the back's side and hides the front's", () => {
    expect(rule(".takeover-card")).toMatch(/perspective:/);
    for (const face of ["front", "back"]) {
      expect(rule(`.takeover-card__${face}`)).toMatch(/backface-visibility:\s*hidden/);
    }
    expect(rule(".takeover-card--open .takeover-card__front")).toMatch(
      /transform:\s*rotateY\(180deg\)/,
    );
    expect(rule(".takeover-card--open .takeover-card__back")).toMatch(
      /transform:\s*rotateY\(0deg\)/,
    );
  });

  it("fades instead of turning under reduced motion", () => {
    expect(reducedMotion).toBeDefined();
    const faces = rule(".takeover-card__front", reducedMotion);
    expect(faces).toMatch(/transform:\s*none/);
    expect(faces).toMatch(/transition:\s*opacity/);
    expect(rule(".takeover-card--open .takeover-card__front", reducedMotion)).toMatch(
      /opacity:\s*0/,
    );
    expect(rule(".takeover-card--open .takeover-card__back", reducedMotion)).toMatch(
      /opacity:\s*1/,
    );
  });

  it("shows 'See details' on touch screens only, at the bottom of the front, in italics", () => {
    const details = rule(".takeover-card__details");
    expect(details).toMatch(/display:\s*none/);
    expect(details).toMatch(/font-style:\s*italic/);
    expect(details).toMatch(/align-self:\s*end/);
    expect(rule(".takeover-card__details", base.split("@media (hover: none)")[1])).toMatch(
      /display:\s*block/,
    );
  });

  it("puts the pin in the back's top-right corner, and wraps the text's first lines around it", () => {
    expect(rule(".takeover-card__back")).toMatch(/position:\s*relative/);
    const pin = rule(".takeover-card__pin");
    expect(pin).toMatch(/position:\s*absolute/);
    expect(pin).toMatch(/top:/);
    expect(pin).toMatch(/right:/);
    expect(rule(".takeover-card__body::before")).toMatch(/float:\s*right/);
  });
});
