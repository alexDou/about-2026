import { TakeoverBoard } from "@/components/domain/what-i-do/takeover-board";
import { Heading } from "@/components/ui/heading";
import { useIntl } from "@/hooks/use-intl";
import { WHAT_I_DO_CONTENT } from "./content";
import styles from "./styles.module.css";

/** The What I do Panel's page: the heading, then the Takeovers as the board deals them. */
export function WhatIDoPage() @{
  const intl = useIntl();

  <section class={styles["what-i-do-page"]}>
    <Heading text={intl.formatMessage({ id: "explore.panel.whatIDo.title" })} />
    <TakeoverBoard groups={WHAT_I_DO_CONTENT.groups} takeovers={WHAT_I_DO_CONTENT.takeovers} />
  </section>;
}
