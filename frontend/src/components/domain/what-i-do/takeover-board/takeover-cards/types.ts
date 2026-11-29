import type { MessageId } from "@/i18n";
import type { TakeoverCardGroupId } from "./takeover-card";

/** A Takeover group as the cards need it: its name. */
export type TakeoverCardsGroup = {
  id: TakeoverCardGroupId;
  name: MessageId;
};

/** A Takeover as its card needs it. */
export type TakeoverCardsTakeover = {
  id: string;
  /** The id of the group the Takeover belongs to. */
  group: TakeoverCardGroupId;
  title: MessageId;
  description: MessageId;
  benefits?: MessageId;
};

export type TakeoverCardsProps = {
  /** Every Takeover group the Takeovers name. */
  groups: readonly TakeoverCardsGroup[];
  /** The Takeovers, one card each, in the order the cards show. */
  takeovers: readonly TakeoverCardsTakeover[];
  /** Which deal of the cards this is: the cards of another deal are new ones, with their front up. */
  deal: number;
};
