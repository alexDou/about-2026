import { useEffect } from "octane";
import { reset } from "../overviews";
import { SkillGroup } from "./skill-group";
import styles from "./styles.module.css";
import type { TSkillGroupsProps } from "./types";

/**
 * The Skills accordion: a band per Skill group, all closed. What is open belongs to this visit:
 * the next one starts closed.
 */
export function SkillGroups({ groups }: TSkillGroupsProps) @{
  useEffect(() => reset, []);

  <div class={styles["skill-groups"]}>
    @for (const group of groups; key group.id) {
      <SkillGroup group={group} />;
    }
  </div>;
}
