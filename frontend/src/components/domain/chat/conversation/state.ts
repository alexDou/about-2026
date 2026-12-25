import { CONVERSATION_STATUS } from "@/services/api";
import { CHAT_SENDER, CONVERSATION_NOTICE, CONVERSATION_PHASE, FINAL_NOTICES } from "./config";
import type { TAgentMessage, TAnswerEnd, TConversationNotice, TConversationState } from "./types";

export const NOT_STARTED: TConversationState = {
  messages: [],
  phase: CONVERSATION_PHASE.idle,
  notice: undefined,
  signed: undefined,
};

const NOTICE_BY_STATUS: Record<TAnswerEnd["conversation"], TConversationNotice | undefined> = {
  [CONVERSATION_STATUS.open]: undefined,
  [CONVERSATION_STATUS.closed]: CONVERSATION_NOTICE.closed,
  [CONVERSATION_STATUS.full]: CONVERSATION_NOTICE.full,
};

/** Only a new Conversation goes on. */
export const conversationOver = ({ notice }: TConversationState) =>
  FINAL_NOTICES.some((final) => final === notice);

/** The last message was not answered and can be sent again. */
export const canResend = ({ notice }: TConversationState) =>
  notice !== undefined &&
  notice !== CONVERSATION_NOTICE.closed &&
  notice !== CONVERSATION_NOTICE.full;

/** The Agent works on an answer or writes it. */
export const agentBusy = ({ phase }: TConversationState) => phase !== CONVERSATION_PHASE.idle;

/** The Visitor's last message. */
export const lastSent = ({ messages }: TConversationState) =>
  messages.findLast(({ sender }) => sender === CHAT_SENDER.visitor);

/** The Agent's answer to the last message, if any of it has arrived. */
function currentAnswer({ messages }: TConversationState): TAgentMessage | undefined {
  const last = messages.at(-1);
  return last?.sender === CHAT_SENDER.agent ? last : undefined;
}

/** The messages before the current answer. */
const beforeAnswer = (state: TConversationState) =>
  currentAnswer(state) ? state.messages.slice(0, -1) : state.messages;

/** The Agent's answer to the last message, or an empty one, changed by `change`. */
function withAnswer(
  state: TConversationState,
  change: (answer: TAgentMessage) => Partial<TAgentMessage>,
) {
  const answer: TAgentMessage = currentAnswer(state) ?? {
    id: `${CHAT_SENDER.agent}-${state.messages.length}`,
    sender: CHAT_SENDER.agent,
    text: "",
    withdrawn: false,
    contact: false,
  };
  return [...beforeAnswer(state), { ...answer, ...change(answer) }];
}

export const messageSent = (state: TConversationState, text: string): TConversationState => ({
  ...state,
  messages: [
    ...state.messages,
    { id: `${CHAT_SENDER.visitor}-${state.messages.length}`, sender: CHAT_SENDER.visitor, text },
  ],
  phase: CONVERSATION_PHASE.thinking,
  notice: undefined,
});

/**
 * The last message goes out again: what had arrived of its answer goes. The message of an expired
 * Conversation starts a new one.
 */
export function messageResent(state: TConversationState): TConversationState {
  const sent = lastSent(state);
  if (sent && state.notice === CONVERSATION_NOTICE.expired) {
    return messageSent(NOT_STARTED, sent.text);
  }
  return {
    ...state,
    messages: beforeAnswer(state),
    phase: CONVERSATION_PHASE.thinking,
    notice: undefined,
  };
}

export const pieceArrived = (state: TConversationState, piece: string): TConversationState => ({
  ...state,
  messages: withAnswer(state, ({ text }) => ({ text: text + piece })),
  phase: CONVERSATION_PHASE.answering,
});

export const answerWithdrawn = (state: TConversationState): TConversationState => ({
  ...state,
  messages: withAnswer(state, () => ({ text: "", withdrawn: true })),
  phase: CONVERSATION_PHASE.answering,
});

/** The answer is complete. A Conversation that closes ends without one: the notice says why. */
export const answerDone = (state: TConversationState, done: TAnswerEnd): TConversationState => ({
  messages: currentAnswer(state)
    ? withAnswer(state, () => ({ contact: done.contact }))
    : state.messages,
  phase: CONVERSATION_PHASE.idle,
  notice: NOTICE_BY_STATUS[done.conversation],
  signed: done.state,
});

export const answerFailed = (
  state: TConversationState,
  notice: TConversationNotice,
): TConversationState => ({ ...state, phase: CONVERSATION_PHASE.idle, notice });
