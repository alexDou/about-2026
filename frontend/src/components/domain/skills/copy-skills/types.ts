import type { TMessageId } from "../../../../i18n";
import type { TCertificateDateValue } from "../format-certificate-date";
import type { TSkillGroupData } from "../skill-groups";

/** How the text builder turns the content into words, so it stays a pure function. */
export type TSkillsTextFormat = {
  /** A message's text, in the Visitor's language. */
  message: (id: TMessageId) => string;
  /** A Certificate's date as shown elsewhere: "Jul 2020", or the year alone. */
  date: (date: TCertificateDateValue) => string;
  /** The word that starts a Certificate's line ("Certified"). */
  certified: string;
};

export type TCopySkillsProps = {
  /** The Skill groups as the Skill group block shows them. */
  groups: readonly TSkillGroupData[];
};
