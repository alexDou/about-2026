import type { PROFILE_KINDS, PROFILE_LOOKS } from "./config";

export type TProfileKind = (typeof PROFILE_KINDS)[keyof typeof PROFILE_KINDS];

export type TProfileLook = (typeof PROFILE_LOOKS)[keyof typeof PROFILE_LOOKS];

/** A profile elsewhere: which icon it gets, the name its link is read by, and its address. */
export type TProfile = {
  kind: TProfileKind;
  label: string;
  url: string;
};

export type TSocialLinksProps = {
  profiles: readonly TProfile[];
  /** Defaults to the plain look. */
  look?: TProfileLook;
};
