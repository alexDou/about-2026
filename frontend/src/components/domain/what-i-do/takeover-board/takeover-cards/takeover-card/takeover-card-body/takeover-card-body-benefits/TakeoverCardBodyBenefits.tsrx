import { useIntl } from "@/hooks/use-intl";
import styles from "./styles.module.css";
import type { TTakeoverCardBodyBenefitsProps } from "./types";

/** The Benefits line under a card's description: a bold label, then the text. */
export function TakeoverCardBodyBenefits({ benefits }: TTakeoverCardBodyBenefitsProps) {
  if (!benefits) return null;

  const intl = useIntl();

  return (
    <p class={styles["takeover-card-body-benefits"]}>
      <strong>{`${intl.formatMessage({ id: "what-i-do.benefits" })}:`}</strong>
      {` ${intl.formatMessage({ id: benefits })}`}
    </p>
  );
}
