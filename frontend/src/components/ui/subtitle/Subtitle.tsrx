import styles from "./styles.module.css";
import type { TSubtitleProps } from "./types";

/** The line under a page's heading. */
export function Subtitle({ text }: TSubtitleProps) @{
  <p class={styles["subtitle"]}>{text}</p>;
}
