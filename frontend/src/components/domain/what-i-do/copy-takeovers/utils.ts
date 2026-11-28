import type { CopyTakeoversGroup, CopyTakeoversTakeover, TakeoversTextFormat } from "./types";

const INDENT = "  ";

const indented = (level: number, text: string) => `${INDENT.repeat(level)}${text}`;

function takeoverLines(takeover: CopyTakeoversTakeover, format: TakeoversTextFormat): string[] {
  return [
    indented(1, format.message(takeover.title)),
    indented(2, format.message(takeover.description)),
    ...(takeover.benefits === undefined
      ? []
      : [indented(2, `${format.benefits}: ${format.message(takeover.benefits)}`)]),
  ];
}

/**
 * All the Takeovers as plain, structured text, two spaces a level: a group's name, then each of
 * its Takeovers' title, description and, where there are Benefits, a "Benefits:" line. The groups
 * come in the order given and each group's Takeovers in the order given, whatever order the list
 * as a whole is in.
 */
export function buildTakeoversText(
  groups: readonly CopyTakeoversGroup[],
  takeovers: readonly CopyTakeoversTakeover[],
  format: TakeoversTextFormat,
): string {
  return groups
    .flatMap((group) => [
      format.message(group.name),
      ...takeovers
        .filter((takeover) => takeover.group === group.id)
        .flatMap((takeover) => takeoverLines(takeover, format)),
    ])
    .join("\n");
}
