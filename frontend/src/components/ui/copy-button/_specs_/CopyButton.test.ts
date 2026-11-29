import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COPIED_MS } from "../config";
import { ACTION_BUTTON_PANELS } from "../../action-button";
import { CopyButton } from "..";

const writeText = vi.fn<(text: string) => Promise<void>>();

const renderButton = (getText: () => string = () => "the text") =>
  render(CopyButton, {
    props: {
      label: "Copy it",
      copiedLabel: "Copied!",
      panel: ACTION_BUTTON_PANELS.skills,
      getText,
    },
  });

const click = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy it" }));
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

describe("CopyButton", () => {
  it("is a button named by its label", () => {
    renderButton();
    expect(screen.getByRole("button", { name: "Copy it" })).toBeInTheDocument();
  });

  it("shows no 'Copied' before a copy, and has a status region ready to announce it", () => {
    renderButton();
    expect(screen.queryByText("Copied!")).toBeNull();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("puts the text it is asked for at the click on the clipboard", async () => {
    const getText = vi.fn<() => string>(() => "fresh text");
    renderButton(getText);
    expect(getText).not.toHaveBeenCalled();
    await click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith("fresh text");
  });

  it("shows its copied label in the status region, so screen readers announce it", async () => {
    renderButton();
    await click();
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
  });

  it("takes the copied label away after a moment", async () => {
    renderButton();
    await click();
    act(() => {
      vi.advanceTimersByTime(COPIED_MS);
    });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("shows no copied label when the browser refuses the copy", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    renderButton();
    await click();
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
