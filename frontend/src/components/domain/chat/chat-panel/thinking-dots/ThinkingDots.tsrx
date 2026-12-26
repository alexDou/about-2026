import styles from "./styles.module.css";

/** Three moving dots in the answer's place until it starts. Assistive technology hears the announcer. */
export function ThinkingDots() @{
  <div class={styles["thinking-dots"]} data-testid="thinking-dots" aria-hidden="true">
    <span class={styles["thinking-dots__dot"]} />
    <span class={styles["thinking-dots__dot"]} />
    <span class={styles["thinking-dots__dot"]} />
  </div>;
}
