import type { MessageId } from "@/i18n";

export type TakeoverCardBodyProps = {
  /** The Takeover's description. */
  description: MessageId;
  /** Under the description, where the Takeover has them. */
  benefits?: MessageId;
};
