import type { MessageId } from "@/i18n";

/** A Takeover group as the copy needs it: its name. The groups' order is the copy order. */
export type CopyTakeoversGroup = {
  id: string;
  name: MessageId;
};

/** A Takeover as the copy needs it: its group, its texts and, where it has them, its Benefits. */
export type CopyTakeoversTakeover = {
  /** The id of the group the Takeover belongs to. */
  group: string;
  title: MessageId;
  description: MessageId;
  benefits?: MessageId;
};

/** How the text builder turns the content into words, so it stays a pure function. */
export type TakeoversTextFormat = {
  /** A message's text, in the Visitor's language. */
  message: (id: MessageId) => string;
  /** The word that starts a Takeover's Benefits line ("Benefits"). */
  benefits: string;
};

export type CopyTakeoversProps = {
  /** The Takeover groups, in copy order. */
  groups: readonly CopyTakeoversGroup[];
  /** The Takeovers, in copy order inside each group. */
  takeovers: readonly CopyTakeoversTakeover[];
};
