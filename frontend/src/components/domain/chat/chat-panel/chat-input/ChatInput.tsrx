import { useId, useState } from "octane";
import { ACTION_BUTTON_PANELS, ActionButton } from "@/components/ui/action-button";
import { useIntl } from "@/hooks/use-intl";
import { CHAT_MESSAGE_MAX_LENGTH, chatRequestSchema } from "@/services/api";
import { nearLimit } from "@/utils/near-limit";
import { SEND_KEY } from "./config";
import styles from "./styles.module.css";
import type { TChatInputProps } from "./types";

/**
 * Where the Visitor writes: a text area that grows with its text, named for assistive technology
 * only, and Send. Enter sends, Shift+Enter adds a line. The message goes out as the contract cleans it; an empty one does not.
 */
export function ChatInput({ content, fieldRef, busy, onSend }: TChatInputProps) @{
  const intl = useIntl();
  const counterId = useId();
  const [draft, setDraft] = useState("");
  // In the units `maxLength` counts, so the counter and the field reach the limit together.
  const showsCounter = nearLimit(draft.length, CHAT_MESSAGE_MAX_LENGTH);

  function send() {
    if (busy) return;
    const request = chatRequestSchema.safeParse({ message: draft });
    if (!request.success) return;
    onSend(request.data.message);
    setDraft("");
  }

  function sendOnEnter(event: KeyboardEvent) {
    // While an input method is composing, Enter confirms the word.
    if (event.key !== SEND_KEY || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    send();
  }

  <div class={styles["chat-input"]}>
    <textarea
      ref={fieldRef}
      class={styles["chat-input__text"]}
      aria-label={intl.formatMessage({ id: content.label })}
      rows={1}
      maxLength={CHAT_MESSAGE_MAX_LENGTH}
      value={draft}
      aria-describedby={showsCounter ? counterId : undefined}
      onInput={(event) => setDraft((event.target as HTMLTextAreaElement).value)}
      onKeyDown={sendOnEnter}
    />
    <div class={styles["chat-input__send"]}>
      <ActionButton
        label={intl.formatMessage({ id: content.send })}
        panel={ACTION_BUTTON_PANELS.chat}
        disabled={busy}
        onClick={send}
      />
    </div>
    @if (showsCounter) {
      <span id={counterId} class={styles["chat-input__counter"]}>
        {intl.formatMessage(
          { id: content.counter },
          { count: draft.length, max: CHAT_MESSAGE_MAX_LENGTH },
        )}
      </span>;
    }
  </div>;
}
