export type TRingWeave = {
  /** Waves around the O. */
  petals: number;
  /** Number of woven lines. */
  weave: number;
  /** Wave amplitude. */
  spread: number;
  /** Sideways sway of each wave. */
  wobble: number;
  /** Animation speed. */
  speed: number;
  /** Band width of the O, in source px. */
  thickness: number;
};

export type TLineWeave = Omit<TRingWeave, "petals"> & {
  /** Distance between waves along the line, in source px. */
  wavelength: number;
};

export type TWeaveSettings = {
  ring: TRingWeave;
  line: TLineWeave;
};

export type TAnimatedLogoProps = {
  /** Accessible name of the logo button. */
  label: string;
  onClick?: (event: MouseEvent) => void;
  /** Overrides the tuned weave settings. */
  settings?: TWeaveSettings;
};
