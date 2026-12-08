import type { TMessageId } from "@/i18n";
import type { TOverviewHeading } from "@/components/domain/skills/overviews";
import type { TSkillEntrySkill } from "@/components/domain/skills/skill-entry";

/** A Skill subgroup as the block shows it. */
export type TSkillSubgroupData = {
  id: string;
  name: TMessageId;
  skills: readonly TSkillEntrySkill[];
};

export type TSkillSubgroupProps = {
  subgroup: TSkillSubgroupData;
  /** The headings of the group the subgroup belongs to. */
  headings: readonly TOverviewHeading[];
};
