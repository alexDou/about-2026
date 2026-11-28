import { SUBLABEL_BY_PANEL } from "./config";
import { useSublabel } from "./hooks/use-sublabel";
import styles from "./styles.module.css";
import type { PanelSubLabelProps } from "./types";

/**
 * The short line under a Panel's title, plain text: only the title is clickable. A Panel without a
 * Sublabel shows nothing. What I do shows no count until its content has loaded.
 */
export function PanelSubLabel({ panel }: PanelSubLabelProps) {
  const id = SUBLABEL_BY_PANEL[panel];
  if (!id) return null;
  // oxlint-disable-next-line react-hooks/rules-of-hooks -- Octane gives each call site its own slot: a hook may follow an early return.
  const { subLabel } = useSublabel(panel, id);
  if (!subLabel) return null;
  return <p class={styles["panel-sub-label"]}>{subLabel}</p>;
}
