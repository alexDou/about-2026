import type { MessageFormatElement } from "@formatjs/icu-messageformat-parser";
import about from "./about.json";
import chat from "./chat.json";
import contact from "./contact.json";
import explore from "./explore.json";
import landing from "./landing.json";
import offline from "./offline.json";
import site from "./site.json";
import skills from "./skills.json";
import whatIDo from "./what-i-do.json";

const files = {
  ...site,
  ...landing,
  ...explore,
  ...offline,
  ...about,
  ...skills,
  ...chat,
  ...contact,
  ...whatIDo,
};

/**
 * The English messages, one file per area, as FormatJS ASTs (`formatjs compile --ast`). They are the
 * source of `TMessageId`. JSON types the AST's `type` as a plain number, hence the cast.
 */
export const enMessages = files as unknown as Readonly<
  Record<keyof typeof files, MessageFormatElement[]>
>;
