import type { CLOSE_BUTTON_TONES } from "./config";

export type CloseButtonTone = (typeof CLOSE_BUTTON_TONES)[keyof typeof CLOSE_BUTTON_TONES];

export type CloseButtonProps = {
  /** What the button does, for its accessible name and its hover title. */
  label: string;
  onClick: () => void;
  /**
   * A Panel's tone: the circle in its colour, the rings and (x) in its text colour. Defaults to
   * none: transparent, drawn in the colour of the surrounding text.
   */
  tone?: CloseButtonTone;
};
