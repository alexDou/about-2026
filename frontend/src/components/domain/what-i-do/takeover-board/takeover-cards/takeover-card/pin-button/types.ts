export type TPinButtonProps = {
  /** Whether the card is held: the button is then the unpin. */
  held: boolean;
  /** Called by a click: it holds the card, or lets it go. */
  onClick: () => void;
  /** Called by a key pressed on the button. */
  onKeyDown: (event: KeyboardEvent) => void;
  /** Holds the button element while it is mounted. */
  buttonRef: { current: HTMLButtonElement | null };
};
