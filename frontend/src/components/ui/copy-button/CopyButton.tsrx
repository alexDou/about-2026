import { ActionButton } from "../action-button";
import { useClipboard } from "@/hooks/use-clipboard";
import { COPIED_MS } from "./config";
import styles from "./styles.module.css";
import type { TCopyButtonProps } from "./types";

/**
 * A button that puts text on the clipboard. Its copied label shows to its left for a moment, in a
 * status region that is always in the page, so screen readers announce it when its text appears.
 * A refused copy shows nothing.
 */
export function CopyButton({ label, copiedLabel, panel, getText }: TCopyButtonProps) @{
  const { copied, copy } = useClipboard(COPIED_MS);

  <div class={styles["copy-button"]}>
    <output class={styles["copy-button__status"]}>{copied ? copiedLabel : ""}</output>
    <ActionButton label={label} panel={panel} onClick={() => copy(getText())} />
  </div>;
}
