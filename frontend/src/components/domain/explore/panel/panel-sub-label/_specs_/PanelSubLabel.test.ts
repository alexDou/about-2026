import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { enMessages, intlWrapper } from "../../../../../../i18n";
import { PANEL_IDS } from "../../../../../../hooks/use-route";
import { WHAT_I_DO_CONTENT } from "../../../../../../pages/what-i-do";
import { SUBLABEL_BY_PANEL } from "../config";
import { PanelSubLabel } from "../PanelSubLabel.tsrx";

const wrapper = intlWrapper();

describe("PanelSubLabel", () => {
  it("shows nothing for a Panel that has no Sublabel", () => {
    const { container } = render(PanelSubLabel, { props: { panel: "about" }, wrapper });
    expect(container).toBeEmptyDOMElement();
  });

  it("shows its message as plain text, not a link", () => {
    render(PanelSubLabel, { props: { panel: "chatWithMe" }, wrapper });
    expect(screen.getByText("AI agent trained on my data")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("takes its message from the messages", () => {
    render(PanelSubLabel, {
      props: { panel: "chatWithMe" },
      wrapper: intlWrapper({ "explore.panel.chatWithMe.sublabel": "KI-Agent" }),
    });
    expect(screen.getByText("KI-Agent")).toBeInTheDocument();
  });

  it("counts the Takeovers of the What I do content, once the content has loaded", async () => {
    const { container } = render(PanelSubLabel, { props: { panel: "whatIDo" }, wrapper });
    // Until the content has loaded there is nothing to count: no raw message id shows.
    expect(container).toBeEmptyDOMElement();
    const count = WHAT_I_DO_CONTENT.takeovers.length;
    expect(await screen.findByText(new RegExp(`^${count} Takeovers?$`))).toBeInTheDocument();
  });
});

describe("Sublabel messages", () => {
  it("exist exactly for the Panels that list one", () => {
    const withMessage = PANEL_IDS.filter(
      (panel) => `explore.panel.${panel}.sublabel` in enMessages,
    );
    expect(withMessage).toEqual(
      PANEL_IDS.filter((panel) => SUBLABEL_BY_PANEL[panel] !== undefined),
    );
  });
});
