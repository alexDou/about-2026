import type { TMessageId } from "../../../../i18n";
import type { TOverviewHeading } from "../overviews";
import type { TCertificateViewCertificate } from "./certificate-view";

/** What a Skill entry shows of a Skill. */
export type TSkillEntrySkill = {
  id: string;
  name: TMessageId;
  /** A short statement in the Owner's words. */
  overview: TMessageId;
  /** The Certificates that back it, if any: each opens in its Certificate view. */
  certificates: readonly TCertificateViewCertificate[];
};

export type TSkillEntryProps = {
  skill: TSkillEntrySkill;
  /** The headings of the Skill's group: they follow when its overview opens or closes. */
  headings: readonly TOverviewHeading[];
};
