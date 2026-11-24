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

/**
 * The Takeovers, in the order they are copied. Placeholders, one per group, until the Owner
 * approves the real list (Unit 5.3): no count is fixed.
 */
export const TAKEOVER_IDS = [
  "placeholderSystemDesign",
  "placeholderAi",
  "placeholderFrontend",
  "placeholderBackend",
  "placeholderCloudDevops",
  "placeholderRnd",
] as const;
