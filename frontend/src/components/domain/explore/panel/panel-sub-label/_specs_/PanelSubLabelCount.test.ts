import { render, screen } from "@octanejs/testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "../../../../../../i18n";
import { PanelSubLabel } from "../PanelSubLabel.tsrx";

const content = vi.hoisted(() => ({ takeovers: [] as unknown[] }));
vi.mock("../../../../../../pages/what-i-do", () => ({ WHAT_I_DO_CONTENT: content }));

describe("PanelSubLabel's count", () => {
  beforeEach(() => {
    content.takeovers = [];
  });

  it.each([
    [0, "0 Takeovers"],
    [1, "1 Takeover"],
    [2, "2 Takeovers"],
    [7, "7 Takeovers"],
  ])("reads %i Takeovers in the content as %j", async (count, text) => {
    content.takeovers = Array.from({ length: count });
    render(PanelSubLabel, { props: { panel: "whatIDo" }, wrapper: intlWrapper() });
    expect(await screen.findByText(text)).toBeInTheDocument();
  });
});
