import type { TMessageId } from "@/i18n";
import type { CHAT_SENDER } from "./config";

export type TChatSender = (typeof CHAT_SENDER)[keyof typeof CHAT_SENDER];

/** One message of the Conversation, as it is shown. */
export type TChatMessage = {
  readonly id: string;
  readonly sender: TChatSender;
  readonly text: string;
};

/** What the chat says: which message each piece of it reads. */
export type TChatPanelContent = {
  /** The name of the list of messages, for assistive technology. */
  readonly conversation: TMessageId;
  /** Who says a message, for assistive technology. */
  readonly senders: Readonly<Record<TChatSender, TMessageId>>;
  readonly starters: {
    readonly label: TMessageId;
    /** Every Starter question there is; a few of them show. */
    readonly questions: readonly TMessageId[];
  };
  readonly input: {
    readonly label: TMessageId;
    readonly counter: TMessageId;
    readonly send: TMessageId;
  };
};

export type TChatPanelProps = {
  content: TChatPanelContent;
};
