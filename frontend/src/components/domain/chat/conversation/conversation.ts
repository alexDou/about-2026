import { createScope } from "octane/signals";
import {
  CHAT_EVENT,
  CHAT_FAILED,
  CHAT_FAILURE,
  fetchChatChallenge,
  streamChatAnswer,
} from "@/services/api";
import type { TChatAnswerPart, TChatFailure } from "@/services/api";
import { solveChallenge } from "@/services/human-check";
import { CHALLENGE_USE_MS, CONVERSATION_NOTICE } from "./config";
import {
  agentBusy,
  answerDone,
  answerFailed,
  answerWithdrawn,
  canResend,
  conversationOver,
  lastSent,
  messageResent,
  messageSent,
  NOT_STARTED,
  pieceArrived,
} from "./state";
import type { TConversationNotice, TConversationState, TPendingChallenge } from "./types";

/**
 * The Conversation, shared by the chat's components. It lives in this module, not in a component:
 * it goes on while the Visitor looks at another Panel, and a reload ends it. The state is a value
 * in one signal; the rules for changing it are in `state.ts`.
 */
const scope = createScope({ scopeKey: "chat-conversation" });
const state$ = scope.signal$<TConversationState>("state", NOT_STARTED);

/** The Conversation as it stands. */
export const conversation$ = scope.derived$("conversation", () => state$.get());

/** The answer on its way, if any. Only its parts count. */
let pending: AbortController | undefined;
let challenge: TPendingChallenge | undefined;

function askChallenge(): TPendingChallenge {
  const asked = { askedAt: Date.now(), response: fetchChatChallenge() };
  // One that did not come is asked for again when it is needed.
  asked.response.catch(() => {
    if (challenge === asked) challenge = undefined;
  });
  return asked;
}

/** The challenge asked for last while it still holds, or a new one. */
const freshChallenge = () =>
  challenge && Date.now() - challenge.askedAt < CHALLENGE_USE_MS ? challenge : askChallenge();

/** The human check for a first message. Each challenge is used once. */
async function solveHumanCheck(): Promise<string> {
  const { response } = freshChallenge();
  challenge = undefined;
  return solveChallenge(await response);
}

function noticeOf(reason: TChatFailure, signed: string | undefined): TConversationNotice {
  // Refused with a state: it is too old, and the same state would be refused again.
  if (reason === CHAT_FAILURE.refused) {
    return signed === undefined ? CONVERSATION_NOTICE.notSent : CONVERSATION_NOTICE.expired;
  }
  return CONVERSATION_NOTICE[reason];
}

function partArrived(state: TConversationState, part: TChatAnswerPart): TConversationState {
  switch (part.event) {
    case CHAT_EVENT.delta:
      return pieceArrived(state, part.data.text);
    case CHAT_EVENT.withdrawn:
      return answerWithdrawn(state);
    case CHAT_EVENT.done:
      return answerDone(state, part.data);
    case CHAT_EVENT.error:
      return answerFailed(state, CONVERSATION_NOTICE.interrupted);
    case CHAT_FAILED:
      return answerFailed(state, noticeOf(part.reason, state.signed));
  }
}

/** Sends `message` and takes its answer, until a new Conversation replaces this one. */
async function ask(message: string) {
  const request = new AbortController();
  pending = request;
  const { signed } = state$.get();
  const current = () => pending === request;
  try {
    const pass = signed === undefined ? { altcha: await solveHumanCheck() } : { state: signed };
    if (!current()) return;
    for await (const part of streamChatAnswer({ message, ...pass }, request.signal)) {
      if (!current()) return;
      state$.set((state) => partArrived(state, part));
    }
  } catch (error) {
    // The service never throws, so the human check failed: no challenge came, or no solution.
    console.error("The chat's human check failed", error);
    if (current()) state$.set((state) => answerFailed(state, CONVERSATION_NOTICE.notSent));
  }
}

/** The chat opened: gets the first message's challenge, which also wakes the Agent. */
export function openChat() {
  if (state$.get().signed === undefined) challenge = freshChallenge();
}

/** Sends the Visitor's message, cleaned and not empty, unless the Agent is busy or the Conversation is over. */
export async function sendMessage(text: string) {
  if (agentBusy(state$.get()) || conversationOver(state$.get())) return;
  state$.set((state) => messageSent(state, text));
  await ask(text);
}

/** Sends the last message again after it failed. */
export async function resendMessage() {
  const failed = lastSent(state$.get());
  if (!failed || !canResend(state$.get())) return;
  state$.set(messageResent);
  await ask(failed.text);
}

/** Forgets the Conversation and drops an answer on its way. */
export function startNewConversation() {
  pending?.abort();
  pending = undefined;
  state$.set(NOT_STARTED);
}
