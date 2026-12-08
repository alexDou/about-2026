import type { TOverviewGroup } from "../overviews";

export type TExpandAllSkillsProps = {
  /** Every group the Skills Panel shows: the switch opens and closes all of them. */
  groups: readonly TOverviewGroup[];
};
