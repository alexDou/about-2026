import type { TMessageId } from "@/i18n";

export type TChatNoticeProps = {
  text: TMessageId;
  /** Read out at once. Off where it would cut off the answer, which the announcer reads first. */
  isAlert: boolean;
  /** The button that sends a failed message again. */
  resend: TMessageId;
  onResend: () => void;
};
