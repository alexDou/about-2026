import { useIntl } from "@/hooks/use-intl";
import { CHAT_SENDER } from "../../conversation";
import { AgentAnswer } from "./agent-answer";
import styles from "./styles.module.css";
import type { TChatMessagesProps } from "./types";

/**
 * The Conversation's messages in order: the Agent's on the left, the Visitor's on the right. The
 * side tells who speaks by sight; assistive technology hears the sender's name first.
 */
export function ChatMessages({
  label,
  senders,
  refusal,
  contactLink,
  messages,
}: TChatMessagesProps) @{
  const intl = useIntl();

  <ol class={styles["chat-messages"]} aria-label={intl.formatMessage({ id: label })}>
    @for (const message of messages; key message.id) {
      <li
        class={[
          styles["chat-messages__message"],
          styles[`chat-messages__message--${message.sender}`],
        ]}
      >
        <span class={styles["chat-messages__sender"]}>
          {`${intl.formatMessage({ id: senders[message.sender] })} `}
        </span>
        @if (message.sender === CHAT_SENDER.agent) {
          <AgentAnswer answer={message} refusal={refusal} contactLink={contactLink} />;
        } @else {
          <p class={styles["chat-messages__text"]}>{message.text}</p>;
        }
      </li>;
    }
  </ol>;
}
