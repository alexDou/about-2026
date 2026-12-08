import type { TMessageId } from "../../../i18n";
import type { TAKEOVER_GROUP_IDS, TAKEOVER_IDS } from "./config";

export type TTakeoverId = (typeof TAKEOVER_IDS)[number];
export type TTakeoverGroupId = (typeof TAKEOVER_GROUP_IDS)[number];

/** One of the six Takeover groups. Each has a background of its own and names its cards. */
export type TTakeoverGroup = {
  id: TTakeoverGroupId;
  name: TMessageId;
};

/** A kind of work the Owner can take over, shown as a flip card. */
export type TTakeover = {
  id: TTakeoverId;
  group: TTakeoverGroupId;
  /** On the card's front. */
  title: TMessageId;
  /** On the back: what the Owner does and why the Owner fits, as one text. */
  description: TMessageId;
  /** What a client gains, on the back under the description; only where it fits. */
  benefits?: TMessageId;
};

/**
 * Everything the What I do Panel shows, as message ids: the text is in `i18n/en/what-i-do.json` and
 * read through `useIntl()`.
 */
export type TWhatIDoContent = {
  /** The six groups, in copy order. */
  groups: readonly TTakeoverGroup[];
  /** One list, in copy order; each Takeover names its group. */
  takeovers: readonly TTakeover[];
};
