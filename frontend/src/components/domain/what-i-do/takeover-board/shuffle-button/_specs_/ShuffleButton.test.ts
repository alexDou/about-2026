import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { ShuffleButton } from "..";

describe("ShuffleButton", () => {
  it("is a button named by the messages", () => {
    render(ShuffleButton, { props: { onShuffle: vi.fn<() => void>() }, wrapper: intlWrapper() });
    expect(screen.getByRole("button", { name: "Shuffle" })).toBeInTheDocument();
  });

  it("takes its name from the messages", () => {
    render(ShuffleButton, {
      props: { onShuffle: vi.fn<() => void>() },
      wrapper: intlWrapper({ "what-i-do.shuffle": "Mischen" }),
    });
    expect(screen.getByRole("button", { name: "Mischen" })).toBeInTheDocument();
  });

  it("asks to shuffle at each click", () => {
    const onShuffle = vi.fn<() => void>();
    render(ShuffleButton, { props: { onShuffle }, wrapper: intlWrapper() });
    fireEvent.click(screen.getByRole("button", { name: "Shuffle" }));
    fireEvent.click(screen.getByRole("button", { name: "Shuffle" }));
    expect(onShuffle).toHaveBeenCalledTimes(2);
  });
});
