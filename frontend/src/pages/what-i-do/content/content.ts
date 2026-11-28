import type { MessageId } from "../../../i18n";
import { TAKEOVER_GROUP_IDS, TAKEOVER_GROUPS } from "./config";
import type { Takeover, TakeoverGroup, TakeoverGroupId, TakeoverId, WhatIDoContent } from "./types";

const group = (id: TakeoverGroupId): TakeoverGroup => ({
  id,
  name: `what-i-do.group.${id}.name`,
});

const takeover = (id: TakeoverId, groupId: TakeoverGroupId, benefits?: MessageId): Takeover => ({
  id,
  group: groupId,
  title: `what-i-do.takeover.${id}.title`,
  description: `what-i-do.takeover.${id}.description`,
  ...(benefits === undefined ? {} : { benefits }),
});

/** The What I do Panel's content: which message each piece of it reads. */
export const WHAT_I_DO_CONTENT: WhatIDoContent = {
  groups: TAKEOVER_GROUP_IDS.map(group),
  takeovers: [
    takeover("businessRequirements", TAKEOVER_GROUPS.systemDesign),
    takeover("applicationModernisation", TAKEOVER_GROUPS.systemDesign),
    takeover("refactoring", TAKEOVER_GROUPS.systemDesign),
    takeover("ideaToMvp", TAKEOVER_GROUPS.systemDesign),
    takeover("technicalLeadership", TAKEOVER_GROUPS.systemDesign),
    takeover("internationalisation", TAKEOVER_GROUPS.systemDesign),
    takeover("aiFeatures", TAKEOVER_GROUPS.ai),
    takeover(
      "reliableSafeAffordableAi",
      TAKEOVER_GROUPS.ai,
      "what-i-do.takeover.reliableSafeAffordableAi.benefits",
    ),
    takeover("mcpServers", TAKEOVER_GROUPS.ai),
    takeover("skillsAndTools", TAKEOVER_GROUPS.ai),
    takeover(
      "aiDrivenDevelopment",
      TAKEOVER_GROUPS.ai,
      "what-i-do.takeover.aiDrivenDevelopment.benefits",
    ),
    takeover("aiAgentsOrchestration", TAKEOVER_GROUPS.ai),
    takeover(
      "componentLibraries",
      TAKEOVER_GROUPS.frontend,
      "what-i-do.takeover.componentLibraries.benefits",
    ),
    takeover("frontendArchitecture", TAKEOVER_GROUPS.frontend),
    takeover(
      "performanceAndSeo",
      TAKEOVER_GROUPS.frontend,
      "what-i-do.takeover.performanceAndSeo.benefits",
    ),
    takeover("realTimeInterfaces", TAKEOVER_GROUPS.frontend),
    takeover("accessibleResponsiveUis", TAKEOVER_GROUPS.frontend),
    takeover(
      "microFrontends",
      TAKEOVER_GROUPS.frontend,
      "what-i-do.takeover.microFrontends.benefits",
    ),
    takeover("serverSideApplications", TAKEOVER_GROUPS.backend),
    takeover("restfulApis", TAKEOVER_GROUPS.backend),
    takeover("graphqlApis", TAKEOVER_GROUPS.backend),
    takeover(
      "databaseOptimisation",
      TAKEOVER_GROUPS.backend,
      "what-i-do.takeover.databaseOptimisation.benefits",
    ),
    takeover("p2pAndRealTime", TAKEOVER_GROUPS.backend),
    takeover("securityByDesign", TAKEOVER_GROUPS.backend),
    takeover(
      "commitToProduction",
      TAKEOVER_GROUPS.cloudDevops,
      "what-i-do.takeover.commitToProduction.benefits",
    ),
    takeover("testFirstStrategy", TAKEOVER_GROUPS.cloudDevops),
    takeover(
      "qualityAndSecurityGates",
      TAKEOVER_GROUPS.cloudDevops,
      "what-i-do.takeover.qualityAndSecurityGates.benefits",
    ),
    takeover("observability", TAKEOVER_GROUPS.cloudDevops),
    takeover("infrastructureAsCode", TAKEOVER_GROUPS.cloudDevops),
    takeover("codeReview", TAKEOVER_GROUPS.cloudDevops),
    takeover("prototyping", TAKEOVER_GROUPS.rnd, "what-i-do.takeover.prototyping.benefits"),
    takeover(
      "emergingTechnologies",
      TAKEOVER_GROUPS.rnd,
      "what-i-do.takeover.emergingTechnologies.benefits",
    ),
    takeover(
      "focusGroupExperiments",
      TAKEOVER_GROUPS.rnd,
      "what-i-do.takeover.focusGroupExperiments.benefits",
    ),
    takeover("experienceExchange", TAKEOVER_GROUPS.rnd),
    takeover("mentoring", TAKEOVER_GROUPS.rnd),
    takeover("agileDevelopment", TAKEOVER_GROUPS.rnd),
  ],
};
