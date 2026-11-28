import type { COPY_BUTTON_PANELS } from "./config";

export type CopyButtonPanel = (typeof COPY_BUTTON_PANELS)[keyof typeof COPY_BUTTON_PANELS];

export type CopyButtonProps = {
  /** The button's name ("Copy skills"). */
  label: string;
  /** What the status shows for a moment after a copy went through ("Copied"). */
  copiedLabel: string;
  /** The page the button sits on: the button takes that page's own colour. */
  panel: CopyButtonPanel;
  /** The text to put on the clipboard, asked for at the click. */
  getText: () => string;
};
