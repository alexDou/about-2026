import { describe, expect, it } from "vitest";
import type { TMessageId } from "@/i18n";
import type { TCopyTakeoversGroup, TCopyTakeoversTakeover, TTakeoversTextFormat } from "../types";
import { buildTakeoversText } from "../utils";

// Message ids stand in for their texts, so the tests do not depend on the wording.
const format: TTakeoversTextFormat = { message: (id) => `<${id}>`, benefits: "Benefits" };

const id = (name: string) => name as TMessageId;

const group = (name: string): TCopyTakeoversGroup => ({ id: name, name: id(`${name}.name`) });

const takeover = (name: string, groupId: string, withBenefits = false): TCopyTakeoversTakeover => ({
  group: groupId,
  title: id(`${name}.title`),
  description: id(`${name}.description`),
  ...(withBenefits ? { benefits: id(`${name}.benefits`) } : {}),
});

describe("buildTakeoversText", () => {
  it("is empty without groups", () => {
    expect(buildTakeoversText([], [], format)).toBe("");
  });

  it("puts a title one level in under its group and its description one deeper, two spaces a level", () => {
    const text = buildTakeoversText([group("g")], [takeover("t", "g")], format);
    expect(text).toBe(["<g.name>", "  <t.title>", "    <t.description>"].join("\n"));
  });

  it("adds a Benefits line under the description where the Takeover has Benefits", () => {
    const text = buildTakeoversText([group("g")], [takeover("t", "g", true)], format);
    expect(text.split("\n")).toEqual([
      "<g.name>",
      "  <t.title>",
      "    <t.description>",
      "    Benefits: <t.benefits>",
    ]);
  });

  it("leaves out the Benefits line where there are no Benefits", () => {
    const text = buildTakeoversText([group("g")], [takeover("t", "g")], format);
    expect(text).not.toContain("Benefits");
  });

  it("takes the word Benefits from the format, so it can be translated", () => {
    const text = buildTakeoversText([group("g")], [takeover("t", "g", true)], {
      ...format,
      benefits: "Vorteile",
    });
    expect(text).toContain("    Vorteile: <t.benefits>");
  });

  it("lists the groups in the order given and a group's Takeovers in the order given", () => {
    const text = buildTakeoversText(
      [group("a"), group("b")],
      [takeover("a1", "a"), takeover("a2", "a"), takeover("b1", "b")],
      format,
    );
    expect(text.split("\n").filter((line) => !line.includes("description"))).toEqual([
      "<a.name>",
      "  <a1.title>",
      "  <a2.title>",
      "<b.name>",
      "  <b1.title>",
    ]);
  });

  it("gathers the Takeovers by group, whatever the order of the list they come in", () => {
    const text = buildTakeoversText(
      [group("a"), group("b")],
      [takeover("b1", "b"), takeover("a1", "a"), takeover("b2", "b"), takeover("a2", "a")],
      format,
    );
    expect(text.split("\n").filter((line) => line.startsWith("  <"))).toEqual([
      "  <a1.title>",
      "  <a2.title>",
      "  <b1.title>",
      "  <b2.title>",
    ]);
  });

  it("still names a group that has no Takeovers", () => {
    expect(buildTakeoversText([group("a"), group("b")], [takeover("b1", "b")], format)).toMatch(
      /^<a\.name>\n<b\.name>\n/,
    );
  });
});
