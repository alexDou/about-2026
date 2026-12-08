import { readFile } from "node:fs/promises";

type TAstElement = { type: number; value?: string };

/** One message file of the English locale, as FormatJS AST (ADR 0003). */
async function messageFile(name: string): Promise<Record<string, TAstElement[]>> {
  return JSON.parse(
    await readFile(new URL(`../../src/i18n/en/${name}.json`, import.meta.url), "utf8"),
  );
}

/** The text of a message that is plain text: a message with an argument or a plural is no text yet. */
function literal(id: string, ast: TAstElement[]): string {
  return ast
    .map((element) => {
      if (element.type !== 0 || element.value === undefined)
        throw new Error(`"${id}" is not a literal message`);
      return element.value;
    })
    .join("");
}

/** What I do's messages, by id, as plain text. */
async function whatIDoMessages(): Promise<Map<string, string>> {
  const file = await messageFile("what-i-do");
  return new Map(Object.entries(file).map(([id, ast]) => [id, literal(id, ast)]));
}

/** A Takeover as the message file has it: the text of its title, description and, where there is one, Benefits. */
export type TTakeoverText = { title: string; description: string; benefits?: string };

/** Every Takeover in the message file. */
export async function takeoverTexts(): Promise<TTakeoverText[]> {
  const messages = await whatIDoMessages();
  return [...messages.keys()]
    .filter((id) => /^what-i-do\.takeover\.[^.]+\.title$/.test(id))
    .map((titleId) => {
      const base = titleId.slice(0, -".title".length);
      return {
        title: messages.get(titleId)!,
        description: messages.get(`${base}.description`)!,
        benefits: messages.get(`${base}.benefits`),
      };
    });
}
