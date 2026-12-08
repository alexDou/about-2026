import type { TMessageId } from "@/i18n";

/** The Landing's URL. */
export const LANDING_PATH = "/";

/** The URL of Explore with no Panel open. */
export const EXPLORE_PATH = "/explore";

/** Explore's Panels, as named kinds, in Explore order. */
export const PANELS = {
  about: "about",
  whatIDo: "whatIDo",
  skills: "skills",
  chatWithMe: "chatWithMe",
  contact: "contact",
} as const;

/** Explore's Panels, in Explore order. */
export const PANEL_IDS = Object.values(PANELS);

/**
 * The message that titles each Panel: on Explore, and in the document's title. It sits here, with
 * the Panels, because the shared `DocumentTitle` may not import from Explore's domain. The key type
 * spells out `TPanelId`, which `types.ts` derives from this module.
 */
export const TITLE_BY_PANEL = {
  about: "explore.panel.about.title",
  whatIDo: "explore.panel.whatIDo.title",
  skills: "explore.panel.skills.title",
  chatWithMe: "explore.panel.chatWithMe.title",
  contact: "explore.panel.contact.title",
} as const satisfies Record<(typeof PANELS)[keyof typeof PANELS], TMessageId>;

/** The URL of each Panel when it is the Expanded panel. */
export const PANEL_PATHS = {
  about: "/about",
  whatIDo: "/what-i-do",
  skills: "/skills",
  chatWithMe: "/chat",
  contact: "/contact",
} as const satisfies Record<(typeof PANELS)[keyof typeof PANELS], `/${string}`>;

/** The two states Explore is in: no Panel open, or one Expanded panel. */
export const EXPLORE_KIND = { default: "default", expanded: "expanded" } as const;
