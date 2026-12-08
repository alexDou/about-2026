import { SUBLABEL_BY_PANEL } from "./config";
import { useSublabel } from "./hooks/use-sublabel";
import styles from "./styles.module.css";
import type { TPanelSubLabelProps } from "./types";

/**
 * The short line under a Panel's title, plain text: only the title is clickable. A Panel without a
 * Sublabel shows nothing. What I do shows no count until its content has loaded.
 */
export function PanelSubLabel({ panel }: TPanelSubLabelProps) {
  const id = SUBLABEL_BY_PANEL[panel];
  if (!id) return null;
  const { subLabel } = useSublabel(panel, id);
  return <p class={styles["panel-sub-label"]}>{subLabel}</p>;
}
