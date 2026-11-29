import type { MessageId } from "@/i18n";

export type HeadingProps = {
  /** The id of the message that is the heading's text. */
  message: MessageId;
  /** Hidden from sight, still the page's heading for assistive technology and for focus. */
  visuallyHidden?: boolean;
};
