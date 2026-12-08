import type { FOCUS_TARGETS } from "./config";

/** An element of a card that takes the focus when the card is held or let go. */
export type TFocusTarget = (typeof FOCUS_TARGETS)[keyof typeof FOCUS_TARGETS];

/** A ref the card's elements are attached to. */
export type TElementRef<T extends HTMLElement> = { current: T | null };

export type TUseCardStateResult = {
  /** Whether the back shows: while a mouse hovers the card, and while it is held. */
  cardIsOpen: boolean;
  /** Whether the card is held with its back up. */
  cardIsHeld: boolean;
  /** For the card's front: the focus returns to it when the card is let go. */
  frontRef: TElementRef<HTMLDivElement>;
  /** For the pin button: it takes the focus when the card is held by the keyboard. */
  pinRef: TElementRef<HTMLButtonElement>;
  /** A mouse came onto the card. */
  hoverCard: () => void;
  /** The mouse left the card. */
  unhoverCard: () => void;
  /** Holds the card open, the focus where it is. */
  holdCard: () => void;
  /** Holds the card open and moves the focus to the pin button, now the unpin. */
  holdCardByKeyboard: () => void;
  /** Lets go of the hold and returns the focus to the front. A hovering mouse keeps the card open. */
  releaseCard: () => void;
};
