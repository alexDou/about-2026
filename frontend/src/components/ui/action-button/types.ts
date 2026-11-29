import type { ACTION_BUTTON_PANELS } from "./config";

export type ActionButtonPanel = (typeof ACTION_BUTTON_PANELS)[keyof typeof ACTION_BUTTON_PANELS];

export type ActionButtonProps = {
  /** The button's name ("Copy skills", "Shuffle"). */
  label: string;
  /** The page the button sits on: the button takes that page's own colour. */
  panel: ActionButtonPanel;
  /** Called at each click. */
  onClick: () => void;
};
