import type { TTakeoverCardsGroup, TTakeoverCardsTakeover } from "./takeover-cards";

export type TTakeoverBoardProps = {
  /** Every Takeover group the Takeovers name, in copy order. */
  groups: readonly TTakeoverCardsGroup[];
  /** The Takeovers, in copy order; the board deals the cards in a random order of its own. */
  takeovers: readonly TTakeoverCardsTakeover[];
};
