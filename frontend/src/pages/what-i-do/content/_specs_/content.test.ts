import { createIntl } from "@formatjs/intl";
import { describe, expect, it } from "vitest";
import { enMessages, type MessageId } from "../../../../i18n";
import { TAKEOVER_GROUPS, TAKEOVER_GROUP_IDS } from "../config";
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
const en = (id: MessageId) => intl.formatMessage({ id });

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

/** The `what-i-do.*` messages in the file: the content reads all of them, no component does yet. */
const WHAT_I_DO_IDS = Object.keys(enMessages).filter((id) => id.startsWith("what-i-do."));

const { groups, takeovers } = WHAT_I_DO_CONTENT;

describe("What I do content", () => {
  it("refers only to messages that exist and format, and every what-i-do.* message is used", () => {
    const referenced = referencedIds(WHAT_I_DO_CONTENT);
    for (const id of referenced) expect(enMessages).toHaveProperty([id]);
    expect(referenced.map((id) => en(id as MessageId))).not.toContain("");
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
