import type { TMessageId } from "@/i18n";
import type { TAKEOVER_CARD_TONES } from "./config";

/** The id of the Takeover group a card belongs to. */
export type TTakeoverCardGroupId = keyof typeof TAKEOVER_CARD_TONES;

export type TTakeoverCardProps = {
  /** The card's group: it gives the card its colours. */
  group: TTakeoverCardGroupId;
  /** The group's name, in the front's top-right corner. */
  groupName: TMessageId;
  /** In the front's centre. */
  title: TMessageId;
  /** On the back. */
  description: TMessageId;
  /** On the back under the description, where the Takeover has them. */
  benefits?: TMessageId;
};
