import type { TSkillGroupData } from "../skill-group";

/** Two small groups: one with a subgroup, one with a plain list of Skills. */
export const GROUPS: readonly TSkillGroupData[] = [
  {
    id: "frontend",
    name: "skills.group.frontend.name",
    skills: [],
    subgroups: [
      {
        id: "frameworksLibraries",
        name: "skills.subgroup.frameworksLibraries.name",
        skills: [
          {
            id: "react",
            name: "skills.skill.react.name",
            overview: "skills.skill.react.overview",
            certificates: [],
          },
        ],
      },
    ],
  },
  {
    id: "testing",
    name: "skills.group.testing.name",
    skills: [
      {
        id: "cucumber",
        name: "skills.skill.cucumber.name",
        overview: "skills.skill.cucumber.overview",
        certificates: [],
      },
    ],
    subgroups: [],
  },
];
