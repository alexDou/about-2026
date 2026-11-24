import type { MessageId } from "../../../i18n";
import type { TAKEOVER_GROUP_IDS, TAKEOVER_IDS } from "./config";

export type TakeoverId = (typeof TAKEOVER_IDS)[number];
export type TakeoverGroupId = (typeof TAKEOVER_GROUP_IDS)[number];

/** One of the six Takeover groups. Each has a background of its own and names its cards. */
export type TakeoverGroup = {
  id: TakeoverGroupId;
  name: MessageId;
};

/** A kind of work the Owner can take over, shown as a flip card. */
export type Takeover = {
  id: TakeoverId;
  group: TakeoverGroupId;
  /** On the card's front. */
  title: MessageId;
  /** On the back: what the Owner does and why the Owner fits, as one text. */
  description: MessageId;
  /** What a client gains, on the back under the description; only where it fits. */
  benefits?: MessageId;
};

/**
 * Everything the What I do Panel shows, as message ids: the text is in `i18n/en/what-i-do.json` and
 * read through `useIntl()`.
 */
export type WhatIDoContent = {
  /** The six groups, in copy order. */
  groups: readonly TakeoverGroup[];
  /** One list, in copy order; each Takeover names its group. */
  takeovers: readonly Takeover[];
};
