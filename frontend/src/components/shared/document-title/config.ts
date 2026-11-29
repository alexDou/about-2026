import { PANELS } from "@/hooks/use-route";

/** The pages a document title names: the site itself (the Landing, Explore with no Panel open) or a Panel. */
export const DOCUMENT_TITLE_PAGES = { site: "site", ...PANELS } as const;
