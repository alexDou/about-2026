/** The Takeover groups, as named kinds. */
export const TAKEOVER_GROUPS = {
  systemDesign: "systemDesign",
  ai: "ai",
  frontend: "frontend",
  backend: "backend",
  cloudDevops: "cloudDevops",
  rnd: "rnd",
} as const;

/** The Takeover groups, in copy order. */
export const TAKEOVER_GROUP_IDS = [
  TAKEOVER_GROUPS.systemDesign,
  TAKEOVER_GROUPS.ai,
  TAKEOVER_GROUPS.frontend,
  TAKEOVER_GROUPS.backend,
  TAKEOVER_GROUPS.cloudDevops,
  TAKEOVER_GROUPS.rnd,
] as const;

/** The Takeovers, in the order they are copied: group by group, cards in display order. */
export const TAKEOVER_IDS = [
  "businessRequirements",
  "applicationModernisation",
  "refactoring",
  "ideaToMvp",
  "technicalLeadership",
  "internationalisation",
  "aiFeatures",
  "reliableSafeAffordableAi",
  "mcpServers",
  "skillsAndTools",
  "aiDrivenDevelopment",
  "aiAgentsOrchestration",
  "componentLibraries",
  "frontendArchitecture",
  "performanceAndSeo",
  "realTimeInterfaces",
  "accessibleResponsiveUis",
  "microFrontends",
  "serverSideApplications",
  "restfulApis",
  "graphqlApis",
  "databaseOptimisation",
  "p2pAndRealTime",
  "securityByDesign",
  "commitToProduction",
  "testFirstStrategy",
  "qualityAndSecurityGates",
  "observability",
  "infrastructureAsCode",
  "codeReview",
  "prototyping",
  "emergingTechnologies",
  "focusGroupExperiments",
  "experienceExchange",
  "mentoring",
  "agileDevelopment",
] as const;
