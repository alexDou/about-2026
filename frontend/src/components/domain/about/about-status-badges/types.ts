import type { TMessageId } from "../../../../i18n";
import type { STATUS_BADGE_KINDS } from "./config";

export type TAboutStatusBadgeKind = (typeof STATUS_BADGE_KINDS)[keyof typeof STATUS_BADGE_KINDS];

/** A status badge: which drawing it gets, and the messages for its text and its `title`. */
export type TAboutStatusBadge = {
  kind: TAboutStatusBadgeKind;
  text: TMessageId;
  title: TMessageId;
};

export type TAboutStatusBadgesProps = {
  badges: readonly TAboutStatusBadge[];
};
