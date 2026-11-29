import { useIntl } from "@/hooks/use-intl";
import styles from "./styles.module.css";
import type { TakeoverCardBodyBenefitsProps } from "./types";

/** The Benefits line under a card's description: a bold label, then the text. */
export function TakeoverCardBodyBenefits({ benefits }: TakeoverCardBodyBenefitsProps) {
  if (!benefits) return null;

  // oxlint-disable-next-line react-hooks/rules-of-hooks -- Octane gives each call site its own slot: a hook may follow an early return.
  const intl = useIntl();

  return (
    <p class={styles["takeover-card-body-benefits"]}>
      <strong>{`${intl.formatMessage({ id: "what-i-do.benefits" })}:`}</strong>
      {` ${intl.formatMessage({ id: benefits })}`}
    </p>
  );
}
