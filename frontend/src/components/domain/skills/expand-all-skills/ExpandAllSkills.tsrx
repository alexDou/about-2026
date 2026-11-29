import "octane/signals";
import { WalkingToggle } from "@/components/ui/walking-toggle";
import { expandedOf, overviews$, setAll } from "../overviews";
import type { ExpandAllSkillsProps } from "./types";

/**
 * Expand all: the walking switch that opens every group and every overview once its walk ends,
 * and closes them all when turned off. It follows what the Visitor opens and closes by hand.
 */
export function ExpandAllSkills({ groups }: ExpandAllSkillsProps) @{
  <WalkingToggle
    position={expandedOf(overviews$.get(), groups)}
    labels={{ off: "skills.expandAll", on: "skills.collapseAll" }}
    onChange={(open) => setAll(groups, open)}
  />;
}
