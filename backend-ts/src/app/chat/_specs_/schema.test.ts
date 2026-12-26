// Contract test: the rules of the frontend's `chat-schema.ts` and of the Agent's models
// (`agent/src/app/chat/models.py`).

import { describe, expect, it } from "vitest";
import { ALTCHA_MAX_LENGTH } from "@/app/human-check";
import {
  ANSWER_MAX_LENGTH,
  CHAT_STATUS,
  CONVERSATION_MAX_MESSAGES,
  MESSAGE_MAX_LENGTH,
  STATE_MAX_LENGTH,
  UNRELATED_MAX,
} from "../config";
import { chatLimitResponseSchema, chatRequestSchema } from "../schema";

function errors(body: unknown): string[] {
  const { error } = chatRequestSchema.safeParse(body);
  return error?.issues.map(({ path, code }) => `${path.join(".")} ${code}`) ?? [];
}

function clean(message: string): string {
  return chatRequestSchema.parse({ message }).message;
}

it("holds the contract's values", () => {
  expect(MESSAGE_MAX_LENGTH).toBe(1000);
  expect(ANSWER_MAX_LENGTH).toBe(2000);
  expect(CONVERSATION_MAX_MESSAGES).toBe(20);
  expect(UNRELATED_MAX).toBe(3);
  expect(ALTCHA_MAX_LENGTH).toBe(2048);
  expect(STATE_MAX_LENGTH).toBe(400_000);
  expect(CHAT_STATUS).toEqual({
    stream: 200,
    refused: 400,
    invalidMessage: 422,
    limitReached: 429,
    unavailable: 503,
  });
});

describe("the answer to a message over a limit", () => {
  it.each(["visitor", "site"])("says whose limit is reached (%s)", (limit) => {
    const body = { detail: "Limit reached", limit };
    expect(chatLimitResponseSchema.parse(body)).toEqual(body);
  });

  it("knows no other limit", () => {
    const body = { detail: "Limit reached", limit: "country" };
    expect(chatLimitResponseSchema.safeParse(body).success).toBe(false);
  });
});

describe("a chat request", () => {
  it.each([
    { message: "Hello", altcha: "abc" },
    { message: "And?", state: "a.b" },
  ])("takes %j", (request) => {
    expect(chatRequestSchema.parse(request)).toEqual(request);
  });

  it.each([
    ["message", MESSAGE_MAX_LENGTH],
    ["altcha", ALTCHA_MAX_LENGTH],
    ["state", STATE_MAX_LENGTH],
  ])("takes %s up to its limit of %i", (field, limit) => {
    expect(errors({ message: "Hello", [field]: "x".repeat(limit) })).toEqual([]);
    expect(errors({ message: "Hello", [field]: "x".repeat(limit + 1) })).toEqual([
      `${field} too_big`,
    ]);
  });

  it("counts length in code points", () => {
    expect(errors({ message: "😀".repeat(1000) })).toEqual([]);
    expect(errors({ message: "😀".repeat(1001) })).toEqual(["message too_big"]);
  });

  it.each(["", "   ", "\n\t\r\n", "\u00A0\u3000\uFEFF", "\0\u0007"])(
    "refuses the empty message %j",
    (message) => {
      expect(errors({ message })).toEqual(["message too_small"]);
    },
  );

  it.each(["\n", "\r\n", "\r", "\v", "\u2028", "\u2029", "\u0085"])(
    "keeps a message's lines, broken by %j",
    (lineBreak) => {
      expect(clean(` One${lineBreak}two\t3\0 `)).toBe("One\ntwo 3");
    },
  );

  it.each(["altcha", "state"])("refuses null for %s", (field) => {
    expect(errors({ message: "Hello", [field]: null })).toEqual([`${field} invalid_type`]);
  });
});
