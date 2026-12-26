// Contract test: the Worker reads the state the Agent signs.

import { describe, expect, it } from "vitest";
import { STATE_KEY } from "@/app/_specs_/mocks";
import { readState } from "../state";
import { FIELDS, sign } from "./states";

// Made with openssl, not with our code. The same vector is in agent/tests/chat/test_state.py.
const SIGNED =
  "eyJ2ZXJzaW9uIjoxLCJjb252ZXJzYXRpb25JZCI6IjNmMmI4YzFlOWQ0YTRmNmI4YTdjNWQyZTFmMGE5YjhjIiwi" +
  "ZXhwaXJlc0F0IjoxNzk4MjAwMDAwLCJtZXNzYWdlcyI6MiwidW5yZWxhdGVkIjoxLCJ0dXJucyI6W3sibWVzc2Fn" +
  "ZSI6Ikdyw7zDn2UhXG5SZWFjdCBvciBTdmVsdGU_IiwiYW5zd2VyIjoiVGhhdCBkZXBlbmRzIG9uIHRoZSBwcm9q" +
  "ZWN0LiJ9XX0.XlBXgDZwpQW0bbkgD-Z5QevKHpjuY0Poc33nl6qQpWI";
const EXPIRY = new Date(1_798_200_000 * 1000);
const BEFORE = new Date(EXPIRY.getTime() - 1000);
const TURN = { message: "x", answer: "y" };

describe("readState", () => {
  it("reads the vector shared with the Agent", () => {
    expect(readState(SIGNED, STATE_KEY, BEFORE)).toEqual({
      version: 1,
      conversationId: "3f2b8c1e9d4a4f6b8a7c5d2e1f0a9b8c",
      expiresAt: 1_798_200_000,
      messages: 2,
      unrelated: 1,
      turns: [{ message: "Grüße!\nReact or Svelte?", answer: "That depends on the project." }],
    });
  });

  it("refuses it from its expiry on", () => {
    expect(readState(SIGNED, STATE_KEY, EXPIRY)).toBeNull();
  });

  it("refuses another key, and cannot do without one", () => {
    expect(readState(SIGNED, "other-key", BEFORE)).toBeNull();
    expect(() => readState(SIGNED, "", BEFORE)).toThrow("CHAT_STATE_HMAC_KEY");
  });

  it.each([
    "",
    ".",
    "abc",
    "Grüße.abc",
    "\uD800.abc",
    SIGNED.slice(1),
    SIGNED.slice(0, -1),
    `${SIGNED}.x`,
    `${SIGNED}=`,
    SIGNED.slice(0, SIGNED.indexOf(".") + 1),
    `A${SIGNED}`,
  ])("refuses the changed token %j", (token) => {
    expect(readState(token, STATE_KEY, BEFORE)).toBeNull();
  });

  it("reads the fields the refusals below start from", () => {
    expect(readState(sign(FIELDS), STATE_KEY, BEFORE)).toEqual(FIELDS);
  });

  it.each([
    Buffer.from("not json"),
    Buffer.from([0xff, 0xfe]),
    [],
    { ...FIELDS, version: 2 },
    { ...FIELDS, messages: 21 },
    { ...FIELDS, messages: 0 },
    { ...FIELDS, messages: 1.5 },
    { ...FIELDS, messages: "1" },
    { ...FIELDS, unrelated: 4 },
    { ...FIELDS, unrelated: -1 },
    { ...FIELDS, conversationId: "" },
    { ...FIELDS, expiresAt: undefined },
    { ...FIELDS, turns: Array.from({ length: 21 }, () => TURN) },
    { ...FIELDS, turns: [{ message: "x" }] },
    { ...FIELDS, turns: [{ ...TURN, message: "" }] },
    { ...FIELDS, turns: [{ ...TURN, message: "x".repeat(1001) }] },
    { ...FIELDS, turns: [{ ...TURN, answer: "y".repeat(2001) }] },
  ])("refuses a signed state of another shape (%#)", (payload) => {
    expect(readState(sign(payload), STATE_KEY, BEFORE)).toBeNull();
  });
});
