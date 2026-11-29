import { useIntl } from "@/hooks/use-intl";
import styles from "./styles.module.css";
import type { ShuffleButtonProps } from "./types";

/** Shuffle: asks for a new random order of the cards. */
export function ShuffleButton({ onShuffle }: ShuffleButtonProps) @{
  const intl = useIntl();

  <button type="button" class={styles["shuffle-button"]} onClick={onShuffle}>
    {intl.formatMessage({ id: "what-i-do.shuffle" })}
  </button>;
}
