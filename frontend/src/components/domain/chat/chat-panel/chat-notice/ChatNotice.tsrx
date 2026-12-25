import "octane/signals";
import { ACTION_BUTTON_PANELS, ActionButton } from "@/components/ui/action-button";
import { useIntl } from "@/hooks/use-intl";
import { canResend, conversation$ } from "../../conversation";
import styles from "./styles.module.css";
import type { TChatNoticeProps } from "./types";

/**
 * Why the Conversation is over or the last message failed. A failed message can go out again without
 * being typed anew.
 */
export function ChatNotice({ text, isAlert, resend, onResend }: TChatNoticeProps) @{
  const intl = useIntl();

  <div class={styles["chat-notice"]}>
    <p class={styles["chat-notice__text"]} role={isAlert ? "alert" : undefined}>
      {intl.formatMessage({ id: text })}
    </p>
    @if (canResend(conversation$.get())) {
      <ActionButton
        label={intl.formatMessage({ id: resend })}
        panel={ACTION_BUTTON_PANELS.chat}
        onClick={onResend}
      />;
    }
  </div>;
}
