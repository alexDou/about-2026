import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { Heading } from "../Heading.tsrx";

describe("Heading", () => {
  it("is the level-one heading of the page, with the given text", () => {
    render(Heading, { props: { message: "explore.panel.skills.title" }, wrapper: intlWrapper() });
    expect(screen.getByRole("heading", { level: 1, name: "Skills" })).toBeInTheDocument();
  });

  it("takes its text from the messages", () => {
    render(Heading, {
      props: { message: "explore.panel.skills.title" },
      wrapper: intlWrapper({ "explore.panel.skills.title": "Fähigkeiten" }),
    });
    expect(screen.getByRole("heading", { level: 1, name: "Fähigkeiten" })).toBeInTheDocument();
  });

  it("can take focus from code but is not a tab stop", () => {
    render(Heading, { props: { message: "explore.panel.skills.title" }, wrapper: intlWrapper() });
    const heading = screen.getByRole("heading");
    expect(heading).toHaveAttribute("tabindex", "-1");
    heading.focus();
    expect(heading).toHaveFocus();
  });

  it("shows by default", () => {
    render(Heading, { props: { message: "explore.panel.skills.title" }, wrapper: intlWrapper() });
    expect(screen.getByRole("heading")).not.toHaveClass("heading--visually-hidden");
  });

  it("can be visually hidden, staying the page's heading for assistive technology and focus", () => {
    render(Heading, {
      props: { message: "explore.panel.about.title", visuallyHidden: true },
      wrapper: intlWrapper(),
    });
    const heading = screen.getByRole("heading", { level: 1, name: "About" });
    expect(heading).toHaveClass("heading", "heading--visually-hidden");
    heading.focus();
    expect(heading).toHaveFocus();
  });
});
