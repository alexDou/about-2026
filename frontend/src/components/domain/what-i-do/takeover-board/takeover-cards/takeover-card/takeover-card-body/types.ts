import type { TMessageId } from "@/i18n";

export type TTakeoverCardBodyProps = {
  /** The Takeover's description. */
  description: TMessageId;
  /** Under the description, where the Takeover has them. */
  benefits?: TMessageId;
};
