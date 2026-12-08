import type { TMessageId } from "@/i18n";
import type { TTakeoverCardGroupId } from "./takeover-card";

/** A Takeover group as the cards need it: its name. */
export type TTakeoverCardsGroup = {
  id: TTakeoverCardGroupId;
  name: TMessageId;
};

/** A Takeover as its card needs it. */
export type TTakeoverCardsTakeover = {
  id: string;
  /** The id of the group the Takeover belongs to. */
  group: TTakeoverCardGroupId;
  title: TMessageId;
  description: TMessageId;
  benefits?: TMessageId;
};

export type TTakeoverCardsProps = {
  /** Every Takeover group the Takeovers name. */
  groups: readonly TTakeoverCardsGroup[];
  /** The Takeovers, one card each, in the order the cards show. */
  takeovers: readonly TTakeoverCardsTakeover[];
  /** Which deal of the cards this is: the cards of another deal are new ones, with their front up. */
  deal: number;
};
