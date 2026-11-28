import { useState } from "octane";
import { useIntl } from "@/hooks/use-intl";
import { TAKEOVER_CARD_TONES } from "./config";
import styles from "./styles.module.css";
import type { TakeoverCardProps } from "./types";

/**
 * One Takeover as a flip card: its group's name and its title on the front, its description and,
 * where there are some, its Benefits on the back. A mouse hovering it turns it to its back;
 * leaving turns it back. Touch and pen never turn it by hovering.
 */
export function TakeoverCard({
  group,
  groupName,
  title,
  description,
  benefits,
}: TakeoverCardProps) @{
  const intl = useIntl();
  const [hovered, setHovered] = useState(false);

  <li
    class={[
      styles["takeover-card"],
      styles[`takeover-card--${TAKEOVER_CARD_TONES[group]}`],
      hovered && styles["takeover-card--open"],
    ]}
    onPointerEnter={(event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(true);
    }}
    onPointerLeave={(event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(false);
    }}
  >
    <div class={styles["takeover-card__front"]}>
      <span class={styles["takeover-card__group"]}>{intl.formatMessage({ id: groupName })}</span>
      <h2 class={styles["takeover-card__title"]}>{intl.formatMessage({ id: title })}</h2>
    </div>
    <div class={styles["takeover-card__back"]}>
      <p class={styles["takeover-card__text"]}>{intl.formatMessage({ id: description })}</p>
      @if (benefits !== undefined) {
        <p class={styles["takeover-card__text"]}>
          <strong>{`${intl.formatMessage({ id: "what-i-do.benefits" })}:`}</strong>
          {` ${intl.formatMessage({ id: benefits })}`}
        </p>;
      }
    </div>
  </li>;
}
