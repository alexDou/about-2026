import { act, renderHook } from "@octanejs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { useCardState } from "..";

const attached: HTMLElement[] = [];

/** The hook with a front and a pin button in the document, for the focus to land on. */
const setup = () => {
  const hook = renderHook(() => useCardState());
  const front = document.createElement("div");
  front.tabIndex = 0;
  const pin = document.createElement("button");
  document.body.append(front, pin);
  attached.push(front, pin);
  hook.result.current.frontRef.current = front;
  hook.result.current.pinRef.current = pin;
  return { ...hook, front, pin };
};

afterEach(() => {
  for (const element of attached.splice(0)) element.remove();
});

describe("useCardState", () => {
  it("starts closed and not held", () => {
    const { result } = setup();
    expect(result.current.cardIsOpen).toBe(false);
    expect(result.current.cardIsHeld).toBe(false);
  });

  it("is open while hovered, and closed when the hover ends", () => {
    const { result } = setup();
    act(() => result.current.hoverCard());
    expect(result.current.cardIsOpen).toBe(true);
    expect(result.current.cardIsHeld).toBe(false);
    act(() => result.current.unhoverCard());
    expect(result.current.cardIsOpen).toBe(false);
  });

  it("is open and held once held, whatever the hover does", () => {
    const { result } = setup();
    act(() => result.current.holdCard());
    act(() => result.current.unhoverCard());
    expect(result.current.cardIsOpen).toBe(true);
    expect(result.current.cardIsHeld).toBe(true);
  });

  it("lets go of the hold only: a hovered card stays open, an unhovered one closes", () => {
    const { result } = setup();
    act(() => result.current.hoverCard());
    act(() => result.current.holdCard());
    act(() => result.current.releaseCard());
    expect(result.current.cardIsHeld).toBe(false);
    expect(result.current.cardIsOpen).toBe(true);
    act(() => result.current.unhoverCard());
    expect(result.current.cardIsOpen).toBe(false);
  });

  it("moves the focus to the pin when held by the keyboard, and to the front when released", () => {
    const { result, front, pin } = setup();
    act(() => result.current.holdCardByKeyboard());
    expect(pin).toHaveFocus();
    act(() => result.current.releaseCard());
    expect(front).toHaveFocus();
  });

  it("moves no focus when held otherwise", () => {
    const { result, front, pin } = setup();
    act(() => result.current.holdCard());
    expect(pin).not.toHaveFocus();
    expect(front).not.toHaveFocus();
  });

  it("does not take the focus back on later renders", () => {
    const { result, front } = setup();
    act(() => result.current.holdCardByKeyboard());
    act(() => result.current.releaseCard());
    const elsewhere = document.createElement("button");
    document.body.append(elsewhere);
    attached.push(elsewhere);
    elsewhere.focus();
    act(() => result.current.hoverCard());
    act(() => result.current.unhoverCard());
    expect(elsewhere).toHaveFocus();
    expect(front).not.toHaveFocus();
  });
});
