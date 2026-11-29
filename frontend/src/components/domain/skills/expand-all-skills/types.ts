import type { OverviewGroup } from "../overviews";

export type ExpandAllSkillsProps = {
  /** Every group the Skills Panel shows: the switch opens and closes all of them. */
  groups: readonly OverviewGroup[];
};
