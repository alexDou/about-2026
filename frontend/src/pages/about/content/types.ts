import type { TMessageId } from "../../../i18n";
import type { ABOUT_BADGE_KINDS, ABOUT_PROFILE_URLS } from "./config";

export type TAboutBadgeKind = (typeof ABOUT_BADGE_KINDS)[number];

/** An availability badge: what its face says and the `title` that explains it. */
export type TAboutBadge = {
  kind: TAboutBadgeKind;
  text: TMessageId;
  title: TMessageId;
};

/**
 * One position in the work history. The text is an optional intro and a list of highlights, each
 * "what was done, my role"; their number is whatever the message file holds. `technologies` is one
 * message: a comma-separated list.
 */
export type TAboutRole = {
  title: TMessageId;
  company: TMessageId;
  period: TMessageId;
  place: TMessageId;
  intro?: TMessageId;
  highlights: readonly TMessageId[];
  technologies: TMessageId;
};

export type TAboutProfileKind = keyof typeof ABOUT_PROFILE_URLS;

/** A profile elsewhere (LinkedIn, GitHub): the name its link is read by, and its address. */
export type TAboutProfile = {
  kind: TAboutProfileKind;
  label: TMessageId;
  url: string;
};

/** The Bio, two paragraphs: what the Owner does professionally, then the personal facts. */
export type TAboutBio = {
  professional: TMessageId;
  personal: TMessageId;
};

export type TAboutEducation = {
  degree: TMessageId;
  school: TMessageId;
  place: TMessageId;
  year: TMessageId;
  /** One sentence on the product and business thinking the degree built. */
  business: TMessageId;
  /** The "{school} · {place} · {year}" line. */
  line: TMessageId;
};

/** A spoken language: its name, the level in words and the CEFR level (none for a native one). */
export type TAboutLanguage = {
  name: TMessageId;
  level: TMessageId;
  cefr?: TMessageId;
};

export type TAboutHobby = {
  name: TMessageId;
  /** A few words of the Owner's own. */
  text: TMessageId;
};

/** The heading of each lower card (the Languages and Hobbies card has one per column). */
export type TAboutHeadings = {
  bio: TMessageId;
  roles: TMessageId;
  education: TMessageId;
  languages: TMessageId;
  hobbies: TMessageId;
};

/** How a language reads: "{name}: {level}", and with its "({cefr})" for a non-native one. */
export type TAboutLanguageLines = {
  plain: TMessageId;
  withCefr: TMessageId;
};

/**
 * Everything the About Panel shows, as message ids: the text is in `i18n/en/about.json`
 * and read through `useIntl()`.
 */
export type TAboutContent = {
  name: TMessageId;
  headline: TMessageId;
  /** The top card's greeting, "Hello, I'm {name}."; the Headline follows it. */
  greeting: TMessageId;
  credo: TMessageId;
  profiles: readonly TAboutProfile[];
  bio: TAboutBio;
  badges: readonly TAboutBadge[];
  /** Newest first. */
  roles: readonly TAboutRole[];
  education: TAboutEducation;
  languages: readonly TAboutLanguage[];
  languageLines: TAboutLanguageLines;
  hobbies: readonly TAboutHobby[];
  headings: TAboutHeadings;
  /** The label before a Role's technologies line, colon included. */
  technologiesLabel: TMessageId;
  /** A Role's "{company} · {period} · {place}" line. */
  roleLine: TMessageId;
  /** The CV download: its button label and the file, served from the site root. */
  cv: { label: TMessageId; url: string };
};
