import { fireEvent, render, screen, within } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { StarterQuestions } from "..";
import type { TStarterQuestionsProps } from "..";

describe("StarterQuestions", () => {
  it("offers each question as a button and hands over the clicked one's text", () => {
    const onPick = vi.fn<TStarterQuestionsProps["onPick"]>();
    render(StarterQuestions, {
      props: {
        label: "chat.starter.label",
        questions: ["chat.starter.best", "chat.starter.outsideWork"],
        onPick,
      },
      wrapper: intlWrapper(),
    });
    const group = screen.getByRole("group", { name: "Starter questions" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual(["Why should I hire him?", "What are his hobbies?"]);
    // One separator between two questions, which a screen reader skips.
    const separators = within(group).getAllByText("⦁");
    expect(separators).toHaveLength(1);
    expect(separators[0]).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: "What are his hobbies?" }));
    expect(onPick).toHaveBeenCalledExactlyOnceWith("What are his hobbies?");
  });
});
