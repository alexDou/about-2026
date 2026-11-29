export type PinButtonProps = {
  /** Whether the card is held: the button is then the unpin. */
  held: boolean;
  /** Called by a click: it holds the card, or lets it go. */
  onClick: () => void;
  /** Called by a key pressed on the button. */
  onKeyDown: (event: KeyboardEvent) => void;
  /** Gets the button element when it mounts, and null when it goes. */
  buttonRef: (button: HTMLButtonElement | null) => void;
};
