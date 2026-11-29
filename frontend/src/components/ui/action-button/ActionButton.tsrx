import cx from "classnames";
import { ACTION_BUTTON_PANELS } from "./config";
import styles from "./styles.module.css";
import type { ActionButtonPanel, ActionButtonProps } from "./types";

/** The class that gives the button each page's own colour. */
const PANEL_CLASSES: Record<ActionButtonPanel, string> = {
  [ACTION_BUTTON_PANELS.skills]: "action-button--skills",
  [ACTION_BUTTON_PANELS.whatIDo]: "action-button--what-i-do",
};

/**
 * A button for a page's controls (Shuffle, Copy skills): as tall as the row's other controls,
 * rounded, in the colour of the page it sits on.
 */
export function ActionButton({ label, panel, onClick }: ActionButtonProps) @{
  <button
    type="button"
    class={cx(styles["action-button"], styles[PANEL_CLASSES[panel]])}
    onClick={onClick}
  >
    {label}
  </button>;
}
