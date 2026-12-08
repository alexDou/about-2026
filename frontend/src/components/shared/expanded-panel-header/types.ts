import type { TMessageId } from "@/i18n";

export type TExpandedPanelHeaderProps = {
  /** The message that is the page's heading. */
  title: TMessageId;
  /** The message of the line under the heading, if the page has one. */
  subtitle?: TMessageId;
  /** Hides the heading from sight; it stays the page's heading for assistive technology and focus. */
  titleHidden?: boolean;
};
