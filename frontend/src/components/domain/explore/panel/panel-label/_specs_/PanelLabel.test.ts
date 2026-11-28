import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "../../../../../../i18n";
import { PanelLabel } from "../PanelLabel.tsrx";

const wrapper = intlWrapper();

describe("PanelLabel", () => {
  it("is the Panel's title as a link to its URL", () => {
    render(PanelLabel, {
      props: { panel: "skills", href: "/skills", onClick: () => {} },
      wrapper,
    });
    expect(screen.getByRole("link", { name: "Skills" })).toHaveAttribute("href", "/skills");
  });

  it("takes the title from the messages", () => {
    render(PanelLabel, {
      props: { panel: "about", href: "/about", onClick: () => {} },
      wrapper: intlWrapper({ "explore.panel.about.title": "Über mich" }),
    });
    expect(screen.getByRole("link", { name: "Über mich" })).toBeInTheDocument();
  });

  it("hands the click to its handler", () => {
    const onClick = vi.fn<(event: MouseEvent) => void>();
    render(PanelLabel, { props: { panel: "skills", href: "/skills", onClick }, wrapper });
    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
