import type { MessageId } from "@/i18n";
import type { FOCUS_TARGETS, TAKEOVER_CARD_TONES } from "./config";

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

/** An element of a card that takes the focus when the card is held or let go. */
export type FocusTarget = (typeof FOCUS_TARGETS)[keyof typeof FOCUS_TARGETS];
