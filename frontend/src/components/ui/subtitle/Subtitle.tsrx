import { useIntl } from "@/hooks/use-intl";
import styles from "./styles.module.css";
import type { SubtitleProps } from "./types";

/** The line under a page's heading, from a message. */
export function Subtitle({ message }: SubtitleProps) @{
  const intl = useIntl();

  <p class={styles["subtitle"]}>{intl.formatMessage({ id: message })}</p>;
}
