import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { PanelSubLabel } from "../PanelSubLabel.tsrx";

const content = vi.hoisted(() => ({ takeovers: Array.from({ length: 7 }) as unknown[] }));
vi.mock("@/pages/what-i-do", () => ({ WHAT_I_DO_CONTENT: content }));

describe("PanelSubLabel's count", () => {
  it("is the number of Takeovers in the content", async () => {
    render(PanelSubLabel, { props: { panel: "whatIDo" }, wrapper: intlWrapper() });
    expect(await screen.findByText("7 Takeovers")).toBeInTheDocument();
  });
});
