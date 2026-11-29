import type { MessageId } from "@/i18n";

export type ExpandedPanelHeaderProps = {
  /** The message that is the page's heading. */
  title: MessageId;
  /** The message of the line under the heading, if the page has one. */
  subtitle?: MessageId;
  /** Hides the heading from sight; it stays the page's heading for assistive technology and focus. */
  titleHidden?: boolean;
};
