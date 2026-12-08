import type { CLOSE_BUTTON_TONES } from "./config";

export type TCloseButtonTone = (typeof CLOSE_BUTTON_TONES)[keyof typeof CLOSE_BUTTON_TONES];

export type TCloseButtonProps = {
  /** What the button does, for its accessible name and its hover title. */
  label: string;
  onClick: () => void;
  /**
   * A Panel's tone: the rings and (x) in its text colour. Defaults to none: drawn in the colour of
   * the surrounding text. The circle is transparent either way.
   */
  tone?: TCloseButtonTone;
};
