import type { TMessageId } from "../../../i18n";
import type {
  CERTIFICATE_IDS,
  CERTIFICATE_ISSUER_IDS,
  SKILL_GROUP_IDS,
  SKILL_IDS,
  SKILL_SUBGROUP_IDS,
} from "./config";

export type TCertificateId = (typeof CERTIFICATE_IDS)[number];
export type TCertificateIssuerId = (typeof CERTIFICATE_ISSUER_IDS)[number];
export type TSkillId = (typeof SKILL_IDS)[number];
export type TSkillGroupId = (typeof SKILL_GROUP_IDS)[number];
export type TSkillSubgroupId = (typeof SKILL_SUBGROUP_IDS)[number];

/** When a Certificate was issued; some give a year only. Formatted for the locale where shown. */
export type TCertificateDate = {
  year: number;
  /** 1 to 12. */
  month?: number;
};

/** A Certificate's image in both formats, each a path from the site root (`public/certificates/`). */
export type TCertificateImage = {
  avif: string;
  /** The fallback for browsers without AVIF. */
  webp: string;
};

/** Proof from an outside issuer that the Owner passed a test or completed a course. */
export type TCertificate = {
  id: TCertificateId;
  title: TMessageId;
  issuer: TMessageId;
  date: TCertificateDate;
  /** Where the Owner placed, such as "Top 10%". */
  ranking?: TMessageId;
  /** The issuer's own page that verifies the Certificate. */
  verifyUrl?: string;
  image: TCertificateImage;
};

/**
 * A named thing the Owner knows. Its depth is told in the overview's words: there is no rating,
 * level or years field.
 */
export type TSkill = {
  id: TSkillId;
  name: TMessageId;
  /** A short statement in the Owner's words. */
  overview: TMessageId;
  /** The Certificates that back this Skill; none for most. */
  certificates: readonly TCertificate[];
};

/** A named set of Skills inside a Skill group, one level deep. It has no statement. */
export type TSkillSubgroup = {
  id: TSkillSubgroupId;
  name: TMessageId;
  skills: readonly TSkill[];
};

/** A named set of related Skills, with the Skill subgroups it may hold. It has no statement. */
export type TSkillGroup = {
  id: TSkillGroupId;
  name: TMessageId;
  skills: readonly TSkill[];
  subgroups: readonly TSkillSubgroup[];
};

/**
 * Everything the Skills Panel shows, as message ids: the text is in `i18n/en/skills.json` and read
 * through `useIntl()`.
 */
export type TSkillsContent = {
  /** In the order they show. */
  groups: readonly TSkillGroup[];
};
