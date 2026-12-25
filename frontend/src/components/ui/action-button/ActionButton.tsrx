import { ACTION_BUTTON_PANELS } from "./config";
import styles from "./styles.module.css";
import type { TActionButtonPanel, TActionButtonProps } from "./types";

/** The class that gives the button each page's own colour. */
const PANEL_CLASSES: Record<TActionButtonPanel, string> = {
  [ACTION_BUTTON_PANELS.skills]: "action-button--skills",
  [ACTION_BUTTON_PANELS.whatIDo]: "action-button--what-i-do",
  [ACTION_BUTTON_PANELS.chat]: "action-button--chat",
};

/**
 * A button for a page's controls (Shuffle, Copy skills, Send): as tall as the row's other
 * controls, rounded, in the button colour of the page it sits on.
 */
export function ActionButton({
  label,
  panel,
  disabled = false,
  buttonRef,
  onClick,
}: TActionButtonProps) @{
  <button
    ref={buttonRef}
    type="button"
    class={[styles["action-button"], styles[PANEL_CLASSES[panel]]]}
    disabled={disabled}
    onClick={onClick}
  >
    {label}
  </button>;
}
