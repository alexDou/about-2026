import { useIntl } from "@/hooks/use-intl";
import { TakeoverCardBodyBenefits } from "./takeover-card-body-benefits";
import styles from "./styles.module.css";
import type { TTakeoverCardBodyProps } from "./types";

/** The text of a card's back: the description, and the Benefits where there are some. */
export function TakeoverCardBody({ description, benefits }: TTakeoverCardBodyProps) @{
  const intl = useIntl();

  <div class={styles["takeover-card-body"]}>
    <p class={styles["takeover-card-body__description"]}>
      {intl.formatMessage({ id: description })}
    </p>
    <TakeoverCardBodyBenefits benefits={benefits} />
  </div>;
}
