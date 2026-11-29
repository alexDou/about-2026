import type { TakeoverCardsGroup, TakeoverCardsTakeover } from "../takeover-cards";

export type TakeoverBoardProps = {
  /** Every Takeover group the Takeovers name, in copy order. */
  groups: readonly TakeoverCardsGroup[];
  /** The Takeovers, in copy order; the board deals the cards in a random order of its own. */
  takeovers: readonly TakeoverCardsTakeover[];
};
