import "octane/signals";
import { WalkingToggle } from "@/components/ui/walking-toggle";
import { useIntl } from "@/hooks/use-intl";
import { expandedOf, overviews$, setAll } from "../overviews";
import type { TExpandAllSkillsProps } from "./types";

/**
 * Expand all: the walking switch that opens every group and every overview once its walk ends,
 * and closes them all when turned off. It follows what the Visitor opens and closes by hand.
 */
export function ExpandAllSkills({ groups }: TExpandAllSkillsProps) @{
  const intl = useIntl();

  <WalkingToggle
    position={expandedOf(overviews$.get(), groups)}
    labels={{
      off: intl.formatMessage({ id: "skills.expandAll" }),
      on: intl.formatMessage({ id: "skills.collapseAll" }),
    }}
    onChange={(open) => setAll(groups, open)}
  />;
}
