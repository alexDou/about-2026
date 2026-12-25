import { useRef, useState } from "octane";
import { shuffled } from "@/utils/shuffled";
import { API_HEALTH, useApiHealth } from "../../api-status";
import { ChatInput } from "./chat-input";
import { ChatMessages } from "./chat-messages";
import { CHAT_SENDER, STARTER_COUNT } from "./config";
import { StarterQuestions } from "./starter-questions";
import styles from "./styles.module.css";
import type { TChatMessage, TChatPanelProps } from "./types";

/**
 * The chat: the Conversation, the input at the bottom, and under it a few Starter questions until
 * the Visitor's first message. It leaves its place to the page's offline note while the backend is
 * down.
 */
export function ChatPanel({ content }: TChatPanelProps) @{
  const health = useApiHealth();
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const [messages, setMessages] = useState<readonly TChatMessage[]>([]);
  const [starters] = useState(() =>
    shuffled(content.starters.questions, Math.random).slice(0, STARTER_COUNT),
  );

  function send(text: string) {
    setMessages((current) => [
      ...current,
      { id: `${CHAT_SENDER.visitor}-${current.length}`, sender: CHAT_SENDER.visitor, text },
    ]);
  }

  function sendStarter(text: string) {
    send(text);
    // The clicked question disappears and would take the keyboard focus with it.
    fieldRef.current?.focus();
  }

  @if (health !== API_HEALTH.down) {
    <div class={styles["chat-panel"]}>
      <div class={styles["chat-panel__conversation"]}>
        @if (messages.length > 0) {
          <ChatMessages
            label={content.conversation}
            senders={content.senders}
            messages={messages}
          />;
        }
      </div>
      <div class={styles["chat-panel__input"]}>
        <ChatInput content={content.input} fieldRef={fieldRef} onSend={send} />
        @if (messages.length === 0) {
          <StarterQuestions
            label={content.starters.label}
            questions={starters}
            onPick={sendStarter}
          />;
        }
      </div>
    </div>;
  }
}
