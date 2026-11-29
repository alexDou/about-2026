import { TakeoverBoard } from "@/components/domain/what-i-do/takeover-board";
import { Heading } from "@/components/ui/heading";
import { WHAT_I_DO_CONTENT } from "./content";
import styles from "./styles.module.css";

/** The What I do Panel's page: the heading, then the Takeovers as the board deals them. */
export function WhatIDoPage() @{
  <section class={styles["what-i-do-page"]}>
    <Heading message="explore.panel.whatIDo.title" />
    <TakeoverBoard groups={WHAT_I_DO_CONTENT.groups} takeovers={WHAT_I_DO_CONTENT.takeovers} />
  </section>;
}
