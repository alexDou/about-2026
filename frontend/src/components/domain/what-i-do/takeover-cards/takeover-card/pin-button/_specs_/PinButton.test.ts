import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { PinButton } from "..";

const MESSAGES = { "what-i-do.pin": "Pin", "what-i-do.unpin": "Unpin" };

const renderButton = (held: boolean, onClick = () => {}) =>
  render(PinButton, {
    props: { held, onClick, onKeyDown: () => {}, buttonRef: { current: null } },
    wrapper: intlWrapper(MESSAGES),
  });

describe("PinButton", () => {
  it("is the pin, named from the messages, while the card is not held", () => {
    renderButton(false);
    const button = screen.getByRole("button", { name: "Pin" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).not.toHaveClass("pin-button--held");
  });

  it("is the unpin, named from the messages, while the card is held", () => {
    renderButton(true);
    expect(screen.getByRole("button", { name: "Unpin" })).toHaveClass("pin-button--held");
  });

  it("draws a different icon for the pin and the unpin, and hides it from screen readers", () => {
    const pin = renderButton(false).container.querySelector("use")!.getAttribute("href");
    const unpin = renderButton(true).container.querySelector("use")!.getAttribute("href");
    expect(pin).not.toBe(unpin);
    expect(screen.getAllByRole("button")[0]!.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn<() => void>();
    renderButton(false, onClick);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
