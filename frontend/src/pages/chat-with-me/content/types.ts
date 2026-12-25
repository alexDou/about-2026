import type { TMessageId } from "@/i18n";

/** What the Chat with me page says: which message each piece of it reads. */
export type TChatContent = {
  readonly title: TMessageId;
  /** The Agent's greeting, the page's subtitle. */
  readonly greeting: TMessageId;
  /** The name of the list of messages, for assistive technology. */
  readonly conversation: TMessageId;
  /** Who says a message, for assistive technology. */
  readonly senders: { readonly agent: TMessageId; readonly visitor: TMessageId };
  readonly starters: {
    readonly label: TMessageId;
    /** Every Starter question; the chat shows a few of them. */
    readonly questions: readonly TMessageId[];
  };
  readonly input: {
    readonly label: TMessageId;
    readonly counter: TMessageId;
    readonly send: TMessageId;
  };
};
