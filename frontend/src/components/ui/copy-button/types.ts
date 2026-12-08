import type { TActionButtonPanel } from "../action-button";

export type TCopyButtonProps = {
  /** The button's name ("Copy skills"). */
  label: string;
  /** What the status shows for a moment after a copy went through ("Copied"). */
  copiedLabel: string;
  /** The page the button sits on: the button takes that page's own colour. */
  panel: TActionButtonPanel;
  /** The text to put on the clipboard, asked for at the click. */
  getText: () => string;
};
