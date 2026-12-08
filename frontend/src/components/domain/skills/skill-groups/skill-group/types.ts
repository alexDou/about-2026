import type { TMessageId } from "@/i18n";
import type { TSkillEntrySkill } from "../../skill-entry";
import type { TSkillSubgroupData } from "./skill-subgroup";

/** A Skill group as the block shows it: its Skills first, then its subgroups. */
export type TSkillGroupData = {
  id: string;
  name: TMessageId;
  skills: readonly TSkillEntrySkill[];
  subgroups: readonly TSkillSubgroupData[];
};

export type TSkillGroupProps = {
  group: TSkillGroupData;
};
