import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { CopyTakeovers } from "..";

const writeText = vi.fn<(text: string) => Promise<void>>();

const GROUPS = [
  { id: "ai", name: "what-i-do.group.ai.name" as TMessageId },
  { id: "backend", name: "what-i-do.group.backend.name" as TMessageId },
];

const TAKEOVERS = [
  {
    group: "backend",
    title: "what-i-do.takeover.restfulApis.title" as TMessageId,
    description: "what-i-do.takeover.restfulApis.description" as TMessageId,
  },
  {
    group: "ai",
    title: "what-i-do.takeover.aiDrivenDevelopment.title" as TMessageId,
    description: "what-i-do.takeover.aiDrivenDevelopment.description" as TMessageId,
    benefits: "what-i-do.takeover.aiDrivenDevelopment.benefits" as TMessageId,
  },
];

const renderCopy = (overrides: Parameters<typeof intlWrapper>[0] = {}) =>
  render(CopyTakeovers, {
    props: { groups: GROUPS, takeovers: TAKEOVERS },
    wrapper: intlWrapper(overrides),
  });

const click = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy takeovers" }));
  });
};

beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

describe("CopyTakeovers", () => {
  it("is a button named by the 'what-i-do.copyTakeovers' message", () => {
    renderCopy({ "what-i-do.copyTakeovers": "Übernahmen kopieren" });
    expect(screen.getByRole("button", { name: "Übernahmen kopieren" })).toBeInTheDocument();
  });

  it("shows no 'Copied' before a copy, and has a status region ready to announce it", () => {
    renderCopy();
    expect(screen.queryByText("Copied")).toBeNull();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("copies every Takeover as structured text, by group, in the Visitor's language", async () => {
    renderCopy({ "what-i-do.benefits": "Vorteile" });
    await click();
    expect(writeText).toHaveBeenCalledTimes(1);
    const lines = writeText.mock.calls[0]![0].split("\n");
    expect(lines[0]).toBe("AI");
    expect(lines[1]).toBe("  AI-driven development process");
    expect(lines[3]).toBe("    Vorteile: Faster delivery without losing control of the code.");
    expect(lines[4]).toBe("Backend");
    expect(lines[5]).toBe("  RESTful APIs");
    expect(lines).toHaveLength(7);
  });

  it("shows 'Copied' in the status region, so screen readers announce it", async () => {
    renderCopy({ "what-i-do.copied": "Kopiert" });
    await click();
    expect(screen.getByRole("status")).toHaveTextContent("Kopiert");
  });
});
