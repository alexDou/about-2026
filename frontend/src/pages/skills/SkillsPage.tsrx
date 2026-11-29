import { ExpandedPanelHeader } from "../../components/shared/expanded-panel-header";
import { CopySkills } from "../../components/domain/skills/copy-skills";
import { ExpandAllSkills } from "../../components/domain/skills/expand-all-skills";
import { SkillGroups } from "../../components/domain/skills/skill-groups";
import { SKILLS_CONTENT } from "./content";
import styles from "./styles.module.css";

/**
 * The Skills Panel's page: the heading, a row for the page's two controls (Expand all on the
 * left, Copy skills on the right), then the accordion: a band per Skill group, all closed.
 */
export function SkillsPage() @{
  <section class={styles["skills-page"]}>
    <ExpandedPanelHeader title="explore.panel.skills.title" />
    <div class={styles["skills-page__header-row"]}>
      <ExpandAllSkills groups={SKILLS_CONTENT.groups} />
      <CopySkills groups={SKILLS_CONTENT.groups} />
    </div>
    <SkillGroups groups={SKILLS_CONTENT.groups} />
  </section>;
}
