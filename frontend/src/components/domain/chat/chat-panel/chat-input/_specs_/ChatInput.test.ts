import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { CHAT_MESSAGE_MAX_LENGTH } from "@/services/api";
import { ChatInput } from "..";
import type { TChatInputProps } from "..";

const renderInput = () => {
  const onSend = vi.fn<TChatInputProps["onSend"]>();
  render(ChatInput, {
    props: {
      content: {
        label: "chat.input.label",
        counter: "chat.input.counter",
        send: "chat.input.send",
      },
      busy: false,
      onSend,
    },
    wrapper: intlWrapper(),
  });
  return onSend;
};

const input = () => screen.getByRole("textbox", { name: "What do you want to know?" });
const type = (value: string) => fireEvent.input(input(), { target: { value } });

describe("ChatInput", () => {
  it("has a name for assistive technology and no label on screen", () => {
    renderInput();
    expect(input()).toBeInTheDocument();
    expect(screen.queryByText("What do you want to know?")).not.toBeInTheDocument();
  });

  it("sends what is typed on Enter, trimmed, and empties itself", () => {
    const onSend = renderInput();
    type("  Does Alex know Rust? ");
    expect(fireEvent.keyDown(input(), { key: "Enter" })).toBe(false);
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Does Alex know Rust?");
    expect(input()).toHaveValue("");
  });

  it("sends with the button too", () => {
    const onSend = renderInput();
    type("Hello");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Hello");
  });

  it("leaves Shift+Enter to the browser, which adds a line, and keeps the lines when sending", () => {
    const onSend = renderInput();
    type("One");
    expect(fireEvent.keyDown(input(), { key: "Enter", shiftKey: true })).toBe(true);
    expect(onSend).not.toHaveBeenCalled();
    type("One\nTwo");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(onSend).toHaveBeenCalledExactlyOnceWith("One\nTwo");
  });

  it("does not send on the Enter that confirms an input method's word", () => {
    const onSend = renderInput();
    type("にほん");
    expect(fireEvent.keyDown(input(), { key: "Enter", isComposing: true })).toBe(true);
    expect(onSend).not.toHaveBeenCalled();
  });

  it("sends nothing while it is empty or blank", () => {
    const onSend = renderInput();
    fireEvent.keyDown(input(), { key: "Enter" });
    type(" \n ");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).not.toHaveBeenCalled();
  });

  it("takes at most as many characters as the contract allows", () => {
    renderInput();
    expect(input()).toHaveAttribute("maxlength", String(CHAT_MESSAGE_MAX_LENGTH));
  });

  it("shows a counter, tied to the input, only near the limit", () => {
    renderInput();
    type("x".repeat(500));
    expect(screen.queryByText(/\/ 1000/)).not.toBeInTheDocument();
    type("x".repeat(950));
    const counter = screen.getByText("950 / 1000");
    expect(input()).toHaveAttribute("aria-describedby", counter.id);
  });
});
