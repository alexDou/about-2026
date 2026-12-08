import type { TMessageId } from "../../../../i18n";

export type TAboutBioCardProps = {
  heading: TMessageId;
  /** Two paragraphs: what the Owner does professionally, then the personal facts. */
  bio: {
    professional: TMessageId;
    personal: TMessageId;
  };
};
