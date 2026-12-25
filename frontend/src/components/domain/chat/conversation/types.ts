import type { CHAT_EVENT, TChallengeResponse, TChatEvent } from "@/services/api";
import type { CHAT_SENDER, CONVERSATION_NOTICE, CONVERSATION_PHASE } from "./config";

export type TChatSender = (typeof CHAT_SENDER)[keyof typeof CHAT_SENDER];

export type TConversationPhase = (typeof CONVERSATION_PHASE)[keyof typeof CONVERSATION_PHASE];

export type TConversationNotice = (typeof CONVERSATION_NOTICE)[keyof typeof CONVERSATION_NOTICE];

export type TVisitorMessage = {
  readonly id: string;
  readonly sender: typeof CHAT_SENDER.visitor;
  readonly text: string;
};

export type TAgentMessage = {
  readonly id: string;
  readonly sender: typeof CHAT_SENDER.agent;
  /** What has arrived of the answer. */
  readonly text: string;
  /** The answer was taken back: the refusal shows in its place. */
  readonly withdrawn: boolean;
  /** The answer points to Contact. */
  readonly contact: boolean;
};

export type TChatMessage = TVisitorMessage | TAgentMessage;

export type TConversationState = {
  readonly messages: readonly TChatMessage[];
  readonly phase: TConversationPhase;
  readonly notice: TConversationNotice | undefined;
  /** The signed state of the last answer, sent with the next message. None before the first. */
  readonly signed: string | undefined;
};

/** What the end of an answer says. */
export type TAnswerEnd = Extract<TChatEvent, { event: typeof CHAT_EVENT.done }>["data"];

/** A challenge on its way or here, and when it was asked for. */
export type TPendingChallenge = {
  readonly askedAt: number;
  readonly response: Promise<TChallengeResponse>;
};
