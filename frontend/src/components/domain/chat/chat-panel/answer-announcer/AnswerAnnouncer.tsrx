import "octane/signals";
import { useIntl } from "@/hooks/use-intl";
import {
  agentBusy,
  canResend,
  CHAT_SENDER,
  CONVERSATION_NOTICE,
  conversation$,
} from "../../conversation";
import styles from "./styles.module.css";
import type { TAnswerAnnouncerProps } from "./types";

/**
 * What a screen reader hears of an answer: that the Agent is thinking, then the finished answer,
 * once. The messages on screen grow piece by piece and are not read out as they do.
 */
export function AnswerAnnouncer({ thinking, refusal, full }: TAnswerAnnouncerProps) @{
  const intl = useIntl();
  const conversation = conversation$.get();
  const last = conversation.messages.at(-1);

  function announcement() {
    if (agentBusy(conversation)) return intl.formatMessage({ id: thinking });
    // An answer that broke off is not finished; the notice says so.
    if (last?.sender !== CHAT_SENDER.agent || canResend(conversation)) return "";
    const answer = last.withdrawn ? intl.formatMessage({ id: refusal }) : last.text;
    return conversation.notice === CONVERSATION_NOTICE.full
      ? `${answer} ${intl.formatMessage({ id: full })}`
      : answer;
  }

  <output class={styles["answer-announcer"]}>{announcement() as string}</output>;
}
