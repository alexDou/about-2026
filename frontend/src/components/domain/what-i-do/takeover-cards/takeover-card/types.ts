import type { MessageId } from "@/i18n";
import type { TAKEOVER_CARD_TONES } from "./config";

/** The id of the Takeover group a card belongs to. */
export type TakeoverCardGroupId = keyof typeof TAKEOVER_CARD_TONES;

export type TakeoverCardProps = {
  /** The card's group: it gives the card its colours. */
  group: TakeoverCardGroupId;
  /** The group's name, in the front's top-right corner. */
  groupName: MessageId;
  /** In the front's centre. */
  title: MessageId;
  /** On the back. */
  description: MessageId;
  /** On the back under the description, where the Takeover has them. */
  benefits?: MessageId;
};
