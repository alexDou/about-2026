import type { TTextPart } from "./types";

const ADDRESS = /https:\/\/[^\s<>"/?#][^\s<>"]*/gu;
const PUNCTUATION_AT_END = /[.,;:!?'’”»*]+$/u;

const count = (text: string, letter: string) => text.split(letter).length - 1;

/** An address without what belongs to the sentence around it: "(see https://a.b/c)." */
function trimmed(address: string): string {
  const bare = address.replace(PUNCTUATION_AT_END, "");
  const closesOutside = bare.endsWith(")") && count(bare, ")") > count(bare, "(");
  return closesOutside ? trimmed(bare.slice(0, -1)) : bare;
}

/** Splits an answer into plain text and its `https://` addresses, in order. */
export function textParts(text: string): readonly TTextPart[] {
  const parts: TTextPart[] = [];
  let end = 0;
  for (const match of text.matchAll(ADDRESS)) {
    const address = trimmed(match[0]);
    parts.push({ text: text.slice(end, match.index), isLink: false });
    parts.push({ text: address, isLink: true });
    end = match.index + address.length;
  }
  return [...parts, { text: text.slice(end), isLink: false }];
}
