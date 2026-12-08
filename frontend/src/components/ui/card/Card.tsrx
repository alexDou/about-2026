import styles from "./styles.module.css";
import type { TCardProps } from "./types";

/** A light card (an article, like the top card): the surface the About Panel's cards share. */
export function Card({ children }: TCardProps) @{
  <article class={styles["card"]}>{children}</article>;
}
