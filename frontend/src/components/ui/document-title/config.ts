import { PANELS } from "@/hooks/use-route";
import type { PanelId } from "@/hooks/use-route";
import type { MessageId } from "@/i18n";

/** The pages a document title names: the site itself (the Landing, Explore with no Panel open) or a Panel. */
export const DOCUMENT_TITLE_PAGES = { site: "site", ...PANELS } as const;

/** The message that names each Panel in its page's title. */
export const PANEL_NAME_BY_PAGE = {
  about: "explore.panel.about.title",
  whatIDo: "explore.panel.whatIDo.title",
  skills: "explore.panel.skills.title",
  chatWithMe: "explore.panel.chatWithMe.title",
  contact: "explore.panel.contact.title",
} as const satisfies Record<PanelId, MessageId>;
