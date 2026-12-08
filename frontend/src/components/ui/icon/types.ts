import type { ICON_SIZES, ICON_TONES } from "./config";

export type TIconSize = (typeof ICON_SIZES)[keyof typeof ICON_SIZES];

export type TIconTone = (typeof ICON_TONES)[keyof typeof ICON_TONES];

export type TIconProps = {
  /** The icon file's URL: an SVG on a 24×24 grid with `id="icon"` on its root. */
  media: string;
  /** Defaults to medium. */
  size?: TIconSize;
  /** Defaults to the colour of the surrounding text. */
  tone?: TIconTone;
  /** What the icon says, when it says something no text beside it does. Otherwise it is hidden. */
  label?: string;
};
