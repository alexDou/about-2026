import type { TMessageId } from "@/i18n";
import type { TChatSender, TConversationNotice } from "../conversation";

/** What the chat says: which message each piece of it reads. */
export type TChatPanelContent = {
  /** The name of the list of messages, for assistive technology. */
  readonly conversation: TMessageId;
  /** Who says a message, for assistive technology. */
  readonly senders: Readonly<Record<TChatSender, TMessageId>>;
  /** Stands for the answer until its first text. */
  readonly thinking: TMessageId;
  /** Takes the place of a withdrawn answer. */
  readonly refusal: TMessageId;
  /** The link under an answer that points to Contact. */
  readonly contactLink: TMessageId;
  /** What the Visitor is told when the Conversation is over or a message failed. */
  readonly notices: Readonly<Record<TConversationNotice, TMessageId>>;
  readonly resend: TMessageId;
  readonly startNew: TMessageId;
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
