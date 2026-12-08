import type { TMessageId } from "../../../../i18n";

/** A spoken language: its name, the level in words and the CEFR level (none for a native one). */
export type TCardLanguage = {
  name: TMessageId;
  level: TMessageId;
  cefr?: TMessageId;
};

export type TCardHobby = {
  name: TMessageId;
  text: TMessageId;
};

export type TAboutLanguagesHobbiesCardProps = {
  headings: { languages: TMessageId; hobbies: TMessageId };
  /** How a language reads: "{name}: {level}", and with its "({cefr})". */
  languageLines: { plain: TMessageId; withCefr: TMessageId };
  languages: readonly TCardLanguage[];
  hobbies: readonly TCardHobby[];
};
