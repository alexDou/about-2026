import { createIntl } from "@formatjs/intl";
import { describe, expect, it } from "vitest";
import { enMessages, type TMessageId } from "../../../../i18n";
import { TAKEOVER_GROUPS, TAKEOVER_GROUP_IDS, TAKEOVER_IDS } from "../config";
import { WHAT_I_DO_CONTENT } from "..";

const intl = createIntl({
  locale: "en",
  defaultLocale: "en",
  messages: enMessages,
  onError: (error) => {
    throw error;
  },
});

/** The English text of one message; throws when it is missing or does not format. */
const en = (id: TMessageId) => intl.formatMessage({ id });

/** Fields that hold no message id: `id` and `group` are names. */
const NOT_IDS = new Set(["id", "group"]);

/** Every message id the content refers to, found at any depth. */
function referencedIds(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(referencedIds);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, inner]) =>
      NOT_IDS.has(key) ? [] : referencedIds(inner),
    );
  }
  return [];
}

/**
 * The messages the components read themselves (Copy takeovers, the cards' "Benefits", pin and
 * "See details"): the content does not refer to them.
 */
const COMPONENT_MESSAGE_IDS = new Set([
  "what-i-do.benefits",
  "what-i-do.copied",
  "what-i-do.copyTakeovers",
  "what-i-do.pin",
  "what-i-do.seeDetails",
  "what-i-do.shuffle",
  "what-i-do.unpin",
]);

/** The `what-i-do.*` messages in the file that are the content's: it reads all of them. */
const WHAT_I_DO_IDS = Object.keys(enMessages).filter(
  (id) => id.startsWith("what-i-do.") && !COMPONENT_MESSAGE_IDS.has(id),
);

const { groups, takeovers } = WHAT_I_DO_CONTENT;

describe("What I do content", () => {
  it("refers only to messages that exist and format, and every what-i-do.* message is used", () => {
    const referenced = referencedIds(WHAT_I_DO_CONTENT);
    for (const id of referenced) expect(enMessages).toHaveProperty([id]);
    expect(referenced.map((id) => en(id as TMessageId))).not.toContain("");
    expect([...new Set(referenced)].toSorted()).toEqual(WHAT_I_DO_IDS.toSorted());
  });

  it("has the six Takeover groups, in copy order", () => {
    expect(groups.map((group) => [group.id, en(group.name)])).toEqual([
      [TAKEOVER_GROUPS.systemDesign, "System design"],
      [TAKEOVER_GROUPS.ai, "AI"],
      [TAKEOVER_GROUPS.frontend, "Frontend"],
      [TAKEOVER_GROUPS.backend, "Backend"],
      [TAKEOVER_GROUPS.cloudDevops, "Cloud & DevOps"],
      [TAKEOVER_GROUPS.rnd, "R&D & teamwork"],
    ]);
    expect(groups.map((group) => group.id)).toEqual([...TAKEOVER_GROUP_IDS]);
  });

  it("puts every Takeover in a known group", () => {
    for (const takeover of takeovers) {
      expect([takeover.id, TAKEOVER_GROUP_IDS.includes(takeover.group)]).toEqual([
        takeover.id,
        true,
      ]);
    }
  });

  it("gives every Takeover a title and a description", () => {
    for (const takeover of takeovers) {
      expect(en(takeover.title).trim()).not.toBe("");
      expect(en(takeover.description).trim()).not.toBe("");
    }
  });

  it("gives Benefits, where there are any, a text", () => {
    const given = takeovers.flatMap((takeover) => takeover.benefits ?? []);
    for (const benefits of given) expect(en(benefits).trim()).not.toBe("");
  });

  it("has no placeholder text left", () => {
    for (const id of WHAT_I_DO_IDS) {
      expect([id, en(id as TMessageId)]).not.toEqual([id, expect.stringMatching(/placeholder/i)]);
    }
    expect(takeovers.map((takeover) => takeover.id).join(" ")).not.toMatch(/placeholder/i);
  });

  it("names each Takeover's own Benefits message, never another card's", () => {
    for (const takeover of takeovers) {
      if (takeover.benefits === undefined) continue;
      expect([takeover.id, takeover.benefits]).toEqual([
        takeover.id,
        `what-i-do.takeover.${takeover.id}.benefits`,
      ]);
    }
  });

  it("lists the ids in the order the content shows its Takeovers", () => {
    expect([...TAKEOVER_IDS]).toEqual(takeovers.map((takeover) => takeover.id));
  });

  it("gives every Takeover its own id", () => {
    const ids = takeovers.map((takeover) => takeover.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has at least one Takeover in every group", () => {
    for (const group of groups) {
      expect([group.id, takeovers.some((takeover) => takeover.group === group.id)]).toEqual([
        group.id,
        true,
      ]);
    }
  });
});
