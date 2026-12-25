import type { RefObject } from "octane";
import type { ACTION_BUTTON_PANELS } from "./config";

export type TActionButtonPanel = (typeof ACTION_BUTTON_PANELS)[keyof typeof ACTION_BUTTON_PANELS];

export type TActionButtonProps = {
  /** The button's name ("Copy skills", "Shuffle"). */
  label: string;
  /** The page the button sits on: the button takes that page's own colour. */
  panel: TActionButtonPanel;
  disabled?: boolean;
  /** The button, for a parent that moves the focus to it. */
  buttonRef?: RefObject<HTMLButtonElement | null>;
  /** Called at each click. */
  onClick: () => void;
};
