import { enMessages, type TMessageId } from "../../../i18n";
import {
  ABOUT_BADGE_KINDS,
  ABOUT_HOBBY_NUMBERS,
  ABOUT_LANGUAGE_KINDS,
  ABOUT_PROFILE_URLS,
  ABOUT_ROLE_NUMBERS,
} from "./config";
import type {
  TAboutBadge,
  TAboutContent,
  TAboutHobby,
  TAboutLanguage,
  TAboutProfile,
  TAboutProfileKind,
  TAboutRole,
} from "./types";

const badge = (kind: (typeof ABOUT_BADGE_KINDS)[number]): TAboutBadge => ({
  kind,
  text: `about.badge.${kind}.text`,
  title: `about.badge.${kind}.title`,
});

const MESSAGE_IDS = Object.keys(enMessages).filter(isMessageId);

function isMessageId(id: string): id is TMessageId {
  return id in enMessages;
}

/** The Role's highlights: every `about.role.<n>.highlight.<position>` message, in position order. */
const highlightsOf = (n: (typeof ABOUT_ROLE_NUMBERS)[number]): TMessageId[] => {
  const prefix = `about.role.${n}.highlight.`;
  const position = (id: string) => Number(id.slice(prefix.length));
  return MESSAGE_IDS.filter((id) => id.startsWith(prefix)).toSorted(
    (a, b) => position(a) - position(b),
  );
};

/** The intro is optional: a Role has one when the message file has `about.role.<n>.intro`. */
const introOf = (n: (typeof ABOUT_ROLE_NUMBERS)[number]): TMessageId | undefined =>
  MESSAGE_IDS.find((id) => id === `about.role.${n}.intro`);

const role = (n: (typeof ABOUT_ROLE_NUMBERS)[number]): TAboutRole => ({
  title: `about.role.${n}.title`,
  company: `about.role.${n}.company`,
  period: `about.role.${n}.period`,
  place: `about.role.${n}.place`,
  intro: introOf(n),
  highlights: highlightsOf(n),
  technologies: `about.role.${n}.technologies`,
});

const language = (kind: (typeof ABOUT_LANGUAGE_KINDS)[number]): TAboutLanguage => ({
  name: `about.language.${kind}.name`,
  level: `about.language.${kind}.level`,
});

/** A language with a CEFR level: every one but the native one. */
const cefrLanguage = (kind: Exclude<(typeof ABOUT_LANGUAGE_KINDS)[number], "russian">) => ({
  ...language(kind),
  cefr: `about.language.${kind}.cefr` as const,
});

const profile = (kind: TAboutProfileKind): TAboutProfile => ({
  kind,
  label: `about.profile.${kind}.label`,
  url: ABOUT_PROFILE_URLS[kind],
});

const hobby = (n: (typeof ABOUT_HOBBY_NUMBERS)[number]): TAboutHobby => ({
  name: `about.hobby.${n}.name`,
  text: `about.hobby.${n}.text`,
});

/** The About Panel's content: which message each piece of it reads. */
export const ABOUT_CONTENT: TAboutContent = {
  name: "about.name",
  headline: "about.headline",
  greeting: "about.greeting.hello",
  credo: "about.credo",
  profiles: [profile("linkedin"), profile("github")],
  bio: {
    professional: "about.bio.professional",
    personal: "about.bio.personal",
  },
  badges: ABOUT_BADGE_KINDS.map(badge),
  roles: ABOUT_ROLE_NUMBERS.map(role),
  education: {
    degree: "about.education.degree",
    school: "about.education.school",
    place: "about.education.place",
    year: "about.education.year",
    business: "about.education.business",
    line: "about.education.line",
  },
  languages: [
    language("russian"),
    cefrLanguage("english"),
    cefrLanguage("german"),
    cefrLanguage("spanish"),
  ],
  languageLines: {
    plain: "about.language.line",
    withCefr: "about.language.lineCefr",
  },
  hobbies: ABOUT_HOBBY_NUMBERS.map(hobby),
  headings: {
    bio: "about.heading.bio",
    roles: "about.heading.roles",
    education: "about.heading.education",
    languages: "about.heading.languages",
    hobbies: "about.heading.hobbies",
  },
  technologiesLabel: "about.roles.technologiesLabel",
  roleLine: "about.role.line",
  cv: { label: "about.cv.label", url: "/cv/alexander-durnev-cv-en.pdf" },
};
