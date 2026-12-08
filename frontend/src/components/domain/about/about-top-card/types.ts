import type { TMessageId } from "../../../../i18n";
import type { TPortraitPhoto } from "./portrait";
import type { TProfile } from "../../../ui/social-links";

/** A profile link as the card gets it: its name as a message id. */
export type TAboutTopCardProfile = Omit<TProfile, "label"> & { label: TMessageId };

/** What the card says, as message ids. */
export type TAboutTopCardContent = {
  name: TMessageId;
  headline: TMessageId;
  /** The greeting's first sentence; it takes the `{name}`. The Headline follows it. */
  greeting: TMessageId;
  credo: TMessageId;
  profiles: readonly TAboutTopCardProfile[];
  cv: { label: TMessageId; url: string };
};

/** The card's media files, as URLs: the photo and the brush stroke under it. */
export type TAboutTopCardMedia = {
  photo: TPortraitPhoto;
  brush: string;
};

export type TAboutTopCardProps = {
  content: TAboutTopCardContent;
  media: TAboutTopCardMedia;
};
