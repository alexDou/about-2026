import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { ExpandedPanelHeader } from "../ExpandedPanelHeader.tsrx";

const stylesheet = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

describe("ExpandedPanelHeader", () => {
  it("is the page's header with its level-one heading, from the title's message", () => {
    render(ExpandedPanelHeader, {
      props: { title: "explore.panel.skills.title" },
      wrapper: intlWrapper(),
    });
    const heading = screen.getByRole("heading", { level: 1, name: "Skills" });
    expect(heading.closest("header")).toHaveClass("expanded-panel-header");
  });

  it("has no subtitle unless it is given one", () => {
    const { container } = render(ExpandedPanelHeader, {
      props: { title: "explore.panel.skills.title" },
      wrapper: intlWrapper(),
    });
    expect(container.querySelector("p")).toBeNull();
  });

  it("puts the subtitle under the heading, from its message", () => {
    render(ExpandedPanelHeader, {
      props: { title: "contact.page.title", subtitle: "contact.page.subtitle" },
      wrapper: intlWrapper(),
    });
    const heading = screen.getByRole("heading", { level: 1, name: "Contact me" });
    const subtitle = screen.getByText("Let me know you're interested");
    expect(heading.compareDocumentPosition(subtitle)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("takes its text from the messages", () => {
    render(ExpandedPanelHeader, {
      props: { title: "contact.page.title", subtitle: "contact.page.subtitle" },
      wrapper: intlWrapper({
        "contact.page.title": "Titel",
        "contact.page.subtitle": "Untertitel",
      }),
    });
    expect(screen.getByRole("heading", { level: 1, name: "Titel" })).toBeInTheDocument();
    expect(screen.getByText("Untertitel")).toBeInTheDocument();
  });

  it("can hide its title from sight, keeping it the page's heading", () => {
    render(ExpandedPanelHeader, {
      props: { title: "explore.panel.about.title", titleHidden: true },
      wrapper: intlWrapper(),
    });
    expect(screen.getByRole("heading", { level: 1, name: "About" })).toHaveClass(
      "heading--visually-hidden",
    );
  });

  it("centres the heading and the subtitle in a grid with a gap", () => {
    expect(stylesheet).toMatch(/\.expanded-panel-header\s*{[^}]*display:\s*grid/);
    expect(stylesheet).toMatch(/\.expanded-panel-header\s*{[^}]*gap:/);
    expect(stylesheet).toMatch(/\.expanded-panel-header\s*{[^}]*justify-items:\s*center/);
  });
});
