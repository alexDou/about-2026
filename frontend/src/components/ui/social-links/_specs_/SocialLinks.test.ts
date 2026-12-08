import { render, screen, within } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { SocialLinks } from "../SocialLinks.tsrx";
import { PROFILE_KINDS, PROFILE_LOOKS } from "../config";
import type { TSocialLinksProps } from "../types";

const profiles: TSocialLinksProps["profiles"] = [
  { kind: PROFILE_KINDS.linkedin, label: "LinkedIn", url: "https://li.test/me" },
  { kind: PROFILE_KINDS.xing, label: "Xing", url: "https://xing.test/me" },
  { kind: PROFILE_KINDS.github, label: "GitHub", url: "https://gh.test/me" },
];

const renderLinks = (look?: TSocialLinksProps["look"]) =>
  render(SocialLinks, { props: { profiles, look } });

describe("SocialLinks", () => {
  it("links each profile, named by its label, in the order given", () => {
    renderLinks();
    const links = within(screen.getByRole("list")).getAllByRole("link");
    expect(
      links.map((link) => [link.getAttribute("aria-label"), link.getAttribute("href")]),
    ).toEqual([
      ["LinkedIn", "https://li.test/me"],
      ["Xing", "https://xing.test/me"],
      ["GitHub", "https://gh.test/me"],
    ]);
  });

  it("draws a different icon for each profile, hidden from assistive technology", () => {
    renderLinks();
    const links = within(screen.getByRole("list")).getAllByRole("link");
    const drawings = links.map((link) => {
      const svg = link.querySelector("svg");
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      return svg?.querySelector("use")?.getAttribute("href");
    });
    expect(drawings.every((href) => href?.endsWith("#icon"))).toBe(true);
    expect(new Set(drawings).size).toBe(profiles.length);
  });

  it("has the plain look unless told otherwise", () => {
    renderLinks();
    expect(screen.getByRole("list").className).toContain("social-links--plain");
  });

  it.each(Object.values(PROFILE_LOOKS))(
    "wears the %s look on the list and on every link",
    (look) => {
      renderLinks(look);
      const list = screen.getByRole("list");
      expect(list.className).toContain(`social-links--${look}`);
      for (const link of within(list).getAllByRole("link")) {
        expect(link.className).toContain(`social-links__link--${look}`);
      }
    },
  );
});
