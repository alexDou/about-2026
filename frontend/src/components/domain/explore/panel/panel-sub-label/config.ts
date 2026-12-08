import type { TPanelId } from "@/hooks/use-route";
import type { TMessageId } from "@/i18n";

/** The message that gives a Panel its Sublabel. A Panel without an entry has no Sublabel. */
export const SUBLABEL_BY_PANEL: Readonly<Partial<Record<TPanelId, TMessageId>>> = {
  whatIDo: "explore.panel.whatIDo.sublabel",
  chatWithMe: "explore.panel.chatWithMe.sublabel",
};
