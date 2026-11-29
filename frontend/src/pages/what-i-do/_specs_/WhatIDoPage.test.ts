import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { WHAT_I_DO_CONTENT } from "../content";
import { WhatIDoPage } from "../WhatIDoPage.tsrx";

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("WhatIDoPage", () => {
  it("shows its heading, titled by the Panel's message", () => {
    render(WhatIDoPage, { props: {}, wrapper: intlWrapper() });
    const heading = screen.getByRole("heading", { level: 1, name: "What I do" });
    expect(heading.closest("header")).toHaveClass("expanded-panel-header");
  });

  it("takes the heading from the messages", () => {
    render(WhatIDoPage, {
      props: {},
      wrapper: intlWrapper({ "explore.panel.whatIDo.title": "Titel" }),
    });
    expect(screen.getByRole("heading", { name: "Titel" })).toBeInTheDocument();
  });

  it("has a Copy takeovers button after the heading", () => {
    render(WhatIDoPage, { props: {}, wrapper: intlWrapper() });
    const heading = screen.getByRole("heading", { level: 1 });
    const button = screen.getByRole("button", { name: "Copy takeovers" });
    expect(heading.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows every Takeover of the content as one card, under the control row", () => {
    render(WhatIDoPage, { props: {}, wrapper: intlWrapper() });
    const cards = screen.getByRole("list");
    expect(cards.children).toHaveLength(WHAT_I_DO_CONTENT.takeovers.length);
    const copy = screen.getByRole("button", { name: "Copy takeovers" });
    expect(copy.compareDocumentPosition(cards) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("copies every Takeover of the content: its six groups, a line per title", async () => {
    render(WhatIDoPage, { props: {}, wrapper: intlWrapper() });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy takeovers" }));
    });
    const lines = writeText.mock.calls[0]![0].split("\n");
    expect(lines.filter((line) => /^\S/.test(line))).toHaveLength(WHAT_I_DO_CONTENT.groups.length);
    expect(lines.filter((line) => /^ {2}\S/.test(line))).toHaveLength(
      WHAT_I_DO_CONTENT.takeovers.length,
    );
  });
});
