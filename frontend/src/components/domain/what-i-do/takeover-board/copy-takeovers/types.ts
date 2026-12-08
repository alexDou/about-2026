import type { TMessageId } from "@/i18n";

/** A Takeover group as the copy needs it: its name. The groups' order is the copy order. */
export type TCopyTakeoversGroup = {
  id: string;
  name: TMessageId;
};

/** A Takeover as the copy needs it: its group, its texts and, where it has them, its Benefits. */
export type TCopyTakeoversTakeover = {
  /** The id of the group the Takeover belongs to. */
  group: string;
  title: TMessageId;
  description: TMessageId;
  benefits?: TMessageId;
};

/** How the text builder turns the content into words, so it stays a pure function. */
export type TTakeoversTextFormat = {
  /** A message's text, in the Visitor's language. */
  message: (id: TMessageId) => string;
  /** The word that starts a Takeover's Benefits line ("Benefits"). */
  benefits: string;
};

export type TCopyTakeoversProps = {
  /** The Takeover groups, in copy order. */
  groups: readonly TCopyTakeoversGroup[];
  /** The Takeovers, in copy order inside each group. */
  takeovers: readonly TCopyTakeoversTakeover[];
};
