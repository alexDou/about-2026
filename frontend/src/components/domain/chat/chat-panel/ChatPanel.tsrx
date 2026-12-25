import "octane/signals";
import { useEffect, useRef, useState } from "octane";
import { ACTION_BUTTON_PANELS, ActionButton } from "@/components/ui/action-button";
import { useIntl } from "@/hooks/use-intl";
import { shuffled } from "@/utils/shuffled";
import { API_HEALTH, useApiHealth } from "../../api-status";
import {
  agentBusy,
  CONVERSATION_NOTICE,
  CONVERSATION_PHASE,
  conversation$,
  conversationOver,
  openChat,
  resendMessage,
  sendMessage,
  startNewConversation,
} from "../conversation";
import { AnswerAnnouncer } from "./answer-announcer";
import { ChatInput } from "./chat-input";
import { ChatMessages } from "./chat-messages";
import { ChatNotice } from "./chat-notice";
import { STARTER_COUNT } from "./config";
import { StarterQuestions } from "./starter-questions";
import styles from "./styles.module.css";
import type { TChatPanelProps } from "./types";

/**
 * The chat: the Conversation, the input at the bottom, and under it a few Starter questions until
 * the Visitor's first message, then the way to a new Conversation. It leaves its place to the
 * page's offline note while the backend is down.
 */
export function ChatPanel({ content }: TChatPanelProps) @{
  const intl = useIntl();
  const health = useApiHealth();
  const conversation = conversation$.get();
  const { messages, phase, notice } = conversation;
  const over = conversationOver(conversation);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const startNewRef = useRef<HTMLButtonElement | null>(null);
  const [sentCount, setSentCount] = useState(0);
  const [focusCount, setFocusCount] = useState(0);
  const [starters] = useState(() =>
    shuffled(content.starters.questions, Math.random).slice(0, STARTER_COUNT),
  );
  useEffect(() => {
    if (health !== API_HEALTH.down) openChat();
  }, [health]);

  // These run after the render that a click, a sent message or the Conversation's end caused: only
  // then the message shows and the element to focus is there.
  useEffect(() => {
    if (sentCount > 0) panelRef.current?.scrollIntoView({ block: "end" });
  }, [sentCount]);
  useEffect(() => {
    if (focusCount > 0) fieldRef.current?.focus({ preventScroll: true });
  }, [focusCount]);
  useEffect(() => {
    // The input went and took the focus with it. A focus elsewhere stays, and so does the page's
    // own when the chat opens on a Conversation that is over.
    const focusLost = document.activeElement === document.body;
    if (over && sentCount > 0 && focusLost) startNewRef.current?.focus({ preventScroll: true });
  }, [over, sentCount]);

  /** For a button that disappears or is disabled when clicked and would take the focus with it. */
  const focusInput = () => setFocusCount((count) => count + 1);

  /** Scrolls to the message just sent, the chat's end at the window's, and is ready for the next. */
  function showSent() {
    setSentCount((count) => count + 1);
    focusInput();
  }

  function send(text: string) {
    void sendMessage(text);
    showSent();
  }

  function sendAgain() {
    void resendMessage();
    showSent();
  }

  function startNew() {
    startNewConversation();
    focusInput();
  }

  @if (health !== API_HEALTH.down) {
    <div ref={panelRef} class={styles["chat-panel"]}>
      <div class={styles["chat-panel__conversation"]}>
        @if (messages.length > 0) {
          <ChatMessages
            label={content.conversation}
            senders={content.senders}
            refusal={content.refusal}
            contactLink={content.contactLink}
            messages={messages}
          />;
        }
        @if (phase === CONVERSATION_PHASE.thinking) {
          // The announcer says it to assistive technology.
          <p class={styles["chat-panel__thinking"]} aria-hidden="true">
            {intl.formatMessage({ id: content.thinking })}
          </p>;
        }
        @if (notice !== undefined) {
          <ChatNotice
            text={content.notices[notice]}
            resend={content.resend}
            isAlert={notice !== CONVERSATION_NOTICE.full}
            onResend={sendAgain}
          />;
        }
        <AnswerAnnouncer
          thinking={content.thinking}
          refusal={content.refusal}
          full={content.notices.full}
        />
        <div class={styles["chat-panel__end"]} />
      </div>
      <div class={styles["chat-panel__input"]}>
        @if (over) {
          <div>
            <ActionButton
              label={intl.formatMessage({ id: content.startNew })}
              panel={ACTION_BUTTON_PANELS.chat}
              buttonRef={startNewRef}
              onClick={startNew}
            />
          </div>;
        } @else {
          <>
            <ChatInput
              content={content.input}
              fieldRef={fieldRef}
              busy={agentBusy(conversation)}
              onSend={send}
            />
            @if (messages.length === 0) {
              <StarterQuestions
                label={content.starters.label}
                questions={starters}
                onPick={send}
              />;
            } @else {
              <button
                type="button"
                class={styles["chat-panel__start-new"]}
                onClick={startNew}
              >
                {intl.formatMessage({ id: content.startNew })}
              </button>;
            }
          </>;
        }
      </div>
    </div>;
  }
}
