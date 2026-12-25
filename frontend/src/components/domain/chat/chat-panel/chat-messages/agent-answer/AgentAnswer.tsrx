import { useIntl } from "@/hooks/use-intl";
import { expandedExplore, PANELS, useRoute } from "@/hooks/use-route";
import styles from "./styles.module.css";
import type { TAgentAnswerProps } from "./types";
import { textParts } from "./utils";

/**
 * One answer of the Agent, as plain text in which `https://` addresses are links, or the refusal in
 * the place of a withdrawn one. An answer that points to Contact ends with a link to that Panel.
 */
export function AgentAnswer({ answer, refusal, contactLink }: TAgentAnswerProps) @{
  const intl = useIntl();
  const { link } = useRoute();
  const contact = link(expandedExplore(PANELS.contact));

  <>
    <p class={styles["agent-answer__text"]}>
      @if (answer.withdrawn) {
        <>{intl.formatMessage({ id: refusal })}</>;
      } @else {
        @for (const part of textParts(answer.text); index i; key i) {
          @if (part.isLink) {
            <a
              class={styles["agent-answer__link"]}
              href={part.text}
              target="_blank"
              rel="noopener noreferrer"
            >
              {part.text}
            </a>;
          } @else {
            <>{part.text}</>;
          }
        }
      }
    </p>
    @if (answer.contact) {
      <a class={styles["agent-answer__link"]} href={contact.href} onClick={contact.onClick}>
        {intl.formatMessage({ id: contactLink })}
      </a>;
    }
  </>;
}
