import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import type { MessageId } from "@/i18n";
import { COPIED_MS } from "../config";
import { CopyTakeovers } from "..";

const css = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

const writeText = vi.fn<(text: string) => Promise<void>>();

const GROUPS = [
  { id: "ai", name: "what-i-do.group.ai.name" as MessageId },
  { id: "backend", name: "what-i-do.group.backend.name" as MessageId },
];

const TAKEOVERS = [
  {
    group: "backend",
    title: "what-i-do.takeover.restfulApis.title" as MessageId,
    description: "what-i-do.takeover.restfulApis.description" as MessageId,
  },
  {
    group: "ai",
    title: "what-i-do.takeover.aiDrivenDevelopment.title" as MessageId,
    description: "what-i-do.takeover.aiDrivenDevelopment.description" as MessageId,
    benefits: "what-i-do.takeover.aiDrivenDevelopment.benefits" as MessageId,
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
  vi.useFakeTimers();
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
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
    renderCopy({ "what-i-do.copyBenefits": "Vorteile" });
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

  it("takes 'Copied' away after a moment", async () => {
    renderCopy();
    await click();
    act(() => {
      vi.advanceTimersByTime(COPIED_MS);
    });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("shows no 'Copied' when the browser refuses the copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    renderCopy();
    await click();
    expect(screen.getByRole("status").textContent).toBe("");
  });
});

describe("CopyTakeovers stylesheet", () => {
  const rule = (selector: string) => {
    const match = new RegExp(`${selector.replaceAll(".", "\\.")}\\s*{([^}]*)}`).exec(css);
    expect(match, `a rule for ${selector}`).not.toBeNull();
    return match![1]!;
  };

  it("makes the button as tall as the row's controls, with rounded ends", () => {
    expect(rule(".copy-takeovers__button")).toMatch(/height:\s*var\(--control-height\)/);
    expect(rule(".copy-takeovers__button")).toMatch(/border-radius:/);
  });

  it("sits on the page's own colour, with dark text and an About-coloured border", () => {
    const button = rule(".copy-takeovers__button");
    expect(button).toMatch(/background(-color)?:\s*var\(--panel-what-i-do\)/);
    expect(button).toMatch(/color:\s*var\(--text-on-light\)/);
    expect(button).toMatch(/border:\s*\S+ solid var\(--panel-about\)/);
  });

  it("is a darker colour on hover, reached with a short transition", () => {
    expect(rule(".copy-takeovers__button:hover")).toMatch(
      /background(-color)?:\s*var\(--copy-takeovers-hover\)/,
    );
    expect(rule(".copy-takeovers")).toMatch(/--copy-takeovers-hover:\s*color-mix\(.*black/);
    expect(rule(".copy-takeovers__button")).toMatch(/transition:\s*background-color/);
  });

  it("sets a font size of its own", () => {
    expect(rule(".copy-takeovers__button")).toMatch(/font-size:\s*\S+/);
  });

  it("lays the status and the button out in a flex row with a gap", () => {
    expect(rule(".copy-takeovers")).toMatch(/display:\s*flex/);
    expect(rule(".copy-takeovers")).toMatch(/gap:/);
  });
});
