import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { ACTION_BUTTON_PANELS, ActionButton } from "..";
import type { TActionButtonPanel } from "..";

const renderButton = (
  onClick = vi.fn<() => void>(),
  panel: TActionButtonPanel = ACTION_BUTTON_PANELS.skills,
) => render(ActionButton, { props: { label: "Do it", panel, onClick } });

describe("ActionButton", () => {
  it("is a button, not a submit, named by its label", () => {
    renderButton();
    const button = screen.getByRole("button", { name: "Do it" });
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onClick at each click", () => {
    const onClick = vi.fn<() => void>();
    renderButton(onClick);
    fireEvent.click(screen.getByRole("button", { name: "Do it" }));
    fireEvent.click(screen.getByRole("button", { name: "Do it" }));
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does nothing while it is disabled", () => {
    const onClick = vi.fn<() => void>();
    render(ActionButton, {
      props: { label: "Do it", panel: ACTION_BUTTON_PANELS.chat, disabled: true, onClick },
    });
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("takes the colour of the page it sits on", () => {
    renderButton(undefined, ACTION_BUTTON_PANELS.whatIDo);
    expect(screen.getByRole("button")).toHaveClass("action-button", "action-button--what-i-do");
  });

  it("has a class for Skills as well", () => {
    renderButton(undefined, ACTION_BUTTON_PANELS.skills);
    expect(screen.getByRole("button")).toHaveClass("action-button--skills");
  });

  it("has a class for Chat with me as well", () => {
    renderButton(undefined, ACTION_BUTTON_PANELS.chat);
    expect(screen.getByRole("button")).toHaveClass("action-button--chat");
  });
});
