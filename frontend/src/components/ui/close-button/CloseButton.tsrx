import styles from "./styles.module.css";
import type { TCloseButtonProps } from "./types";

/**
 * A small round close button: a transparent circle with a thin outer ring, a thin inner ring and
 * an (x), in one SVG, drawn in a Panel's text colour. Its parent places it; the label names it for
 * screen readers.
 */
export function CloseButton({ label, onClick, tone }: TCloseButtonProps) @{
  <button
    type="button"
    class={[styles["close-button"], tone && styles[`close-button--${tone}`]]}
    title={label}
    aria-label={label}
    onClick={onClick}
  >
    <svg
      class={styles["close-button__icon"]}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <circle class={styles["close-button__fill"]} cx="12" cy="12" r="12" />
      <circle class={styles["close-button__ring"]} cx="12" cy="12" r="11.5" />
      <circle class={styles["close-button__ring"]} cx="12" cy="12" r="8.25" />
      // Arms of 3 from the centre: with its round ends the (x) keeps clear of the inner ring.
      <path class={styles["close-button__cross"]} d="M9 9l6 6M15 9l-6 6" />
    </svg>
  </button>;
}
