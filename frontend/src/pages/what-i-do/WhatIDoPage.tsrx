import { CopyTakeovers } from "@/components/domain/what-i-do/copy-takeovers";
import { TakeoverCards } from "@/components/domain/what-i-do/takeover-cards";
import { Heading } from "@/components/ui/heading";
import { useIntl } from "@/hooks/use-intl";
import { WHAT_I_DO_CONTENT } from "./content";
import styles from "./styles.module.css";

/**
 * The What I do Panel's page: the heading, a row for the page's controls (Copy takeovers on the
 * right; the left is kept for Shuffle), then every Takeover as a card.
 */
export function WhatIDoPage() @{
  const intl = useIntl();

  <section class={styles["what-i-do-page"]}>
    <Heading text={intl.formatMessage({ id: "explore.panel.whatIDo.title" })} />
    <div class={styles["what-i-do-page__header-row"]}>
      <CopyTakeovers groups={WHAT_I_DO_CONTENT.groups} takeovers={WHAT_I_DO_CONTENT.takeovers} />
    </div>
    <TakeoverCards groups={WHAT_I_DO_CONTENT.groups} takeovers={WHAT_I_DO_CONTENT.takeovers} />
  </section>;
}
