import cx from "classnames";
import { useClipboard } from "@/hooks/use-clipboard";
import { COPIED_MS, COPY_BUTTON_PANELS } from "./config";
import styles from "./styles.module.css";
import type { CopyButtonPanel, CopyButtonProps } from "./types";

/** The class that gives the button each page's own colour. */
const PANEL_CLASSES: Record<CopyButtonPanel, string> = {
  [COPY_BUTTON_PANELS.skills]: "copy-button--skills",
  [COPY_BUTTON_PANELS.whatIDo]: "copy-button--what-i-do",
};

/**
 * A button that puts text on the clipboard. Its copied label shows to its left for a moment, in a
 * status region that is always in the page, so screen readers announce it when its text appears.
 * A refused copy shows nothing.
 */
export function CopyButton({ label, copiedLabel, panel, getText }: CopyButtonProps) @{
  const { copied, copy } = useClipboard(COPIED_MS);

  <div class={cx(styles["copy-button"], styles[PANEL_CLASSES[panel]])}>
    <output class={styles["copy-button__status"]}>{copied ? copiedLabel : ""}</output>
    <button type="button" class={styles["copy-button__button"]} onClick={() => copy(getText())}>
      {label}
    </button>
  </div>;
}
