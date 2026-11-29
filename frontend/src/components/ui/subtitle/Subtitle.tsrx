import styles from "./styles.module.css";
import type { SubtitleProps } from "./types";

/** The line under a page's heading. */
export function Subtitle({ text }: SubtitleProps) @{
  <p class={styles["subtitle"]}>{text}</p>;
}
