// Contract test: the zod schemas hold the rules of the backend's Pydantic models
// (`backend/src/app/chat/models.py`, tested in `backend/tests/chat/test_models.py`).
import { describe, expect, it } from "vitest";
import { chatEventSchema, chatLimitResponseSchema, chatRequestSchema } from "../chat-schema";
import {
  ALTCHA_MAX_LENGTH,
  CHAT_CHALLENGE_URL,
  CHAT_STATUS,
  CONVERSATION_MAX_MESSAGES,
  CHAT_MESSAGE_MAX_LENGTH,
  CHAT_STATE_MAX_LENGTH,
} from "../config";

function issues(fields: Record<string, unknown>) {
  const result = chatRequestSchema.safeParse({ message: "Hello", ...fields });
  expect(result.success).toBe(false);
  return result.error?.issues.map((issue) => ({ path: issue.path.join("."), code: issue.code }));
}

const char = (codePoint: number) => String.fromCodePoint(codePoint);

describe("chatRequestSchema", () => {
  it("accepts a first and a following message", () => {
    const first = { message: "Hello", altcha: "abc" };
    const following = { message: "And?", state: "a.b" };
    expect(chatRequestSchema.parse(first)).toEqual(first);
    expect(chatRequestSchema.parse(following)).toEqual(following);
  });

  it("holds the contract's limits", () => {
    expect(CHAT_MESSAGE_MAX_LENGTH).toBe(1000);
    expect(CONVERSATION_MAX_MESSAGES).toBe(20);
    expect(CHAT_STATE_MAX_LENGTH).toBe(400_000);
  });

  it.each([
    ["message", CHAT_MESSAGE_MAX_LENGTH],
    ["altcha", ALTCHA_MAX_LENGTH],
    ["state", CHAT_STATE_MAX_LENGTH],
  ])("holds the limit of %s", (field, limit) => {
    const value = "x".repeat(limit);
    expect(chatRequestSchema.parse({ message: "Hello", [field]: value })).toMatchObject({
      [field]: value,
    });
    expect(issues({ [field]: `${value}x` })).toEqual([{ path: field, code: "too_big" }]);
  });

  it("counts length in code points, as the backend does", () => {
    const emoji = char(0x1f600);
    expect(chatRequestSchema.safeParse({ message: emoji.repeat(1000) }).success).toBe(true);
    expect(issues({ message: emoji.repeat(1001) })).toEqual([{ path: "message", code: "too_big" }]);
  });

  it.each(["", "   ", "\n\t\r\n", char(0xa0) + char(0x3000) + char(0xfeff), char(0) + char(7)])(
    "rejects an empty message (%j)",
    (message) => {
      expect(issues({ message })).toEqual([{ path: "message", code: "too_small" }]);
    },
  );

  it.each(["\n", "\r\n", "\r", char(0x2028), char(0x2029), char(0x85)])(
    "keeps the lines of a message (%j)",
    (lineBreak) => {
      const message = ` One${lineBreak}two\t3${char(0)} `;
      expect(chatRequestSchema.parse({ message }).message).toBe("One\ntwo 3");
    },
  );

  it.each(["altcha", "state"])("rejects an explicit null for the optional %s", (field) => {
    expect(issues({ [field]: null })).toEqual([{ path: field, code: "invalid_type" }]);
  });
});

describe("chatEventSchema", () => {
  // The same data as the frames in backend/tests/chat/test_models.py.
  it.each([
    { event: "delta", data: { text: "Grüße\nAlex" } },
    { event: "withdrawn", data: {} },
    { event: "done", data: { state: "a.b", conversation: "open", contact: true } },
    { event: "done", data: { state: "a.b", conversation: "closed", contact: false } },
    { event: "done", data: { state: "a.b", conversation: "full", contact: false } },
    { event: "error", data: {} },
  ])("reads $event", (event) => {
    expect(chatEventSchema.parse(event)).toEqual(event);
  });

  it.each([
    { event: "thinking", data: {} },
    { event: "delta", data: {} },
    { event: "done", data: { state: "a.b", conversation: "paused", contact: true } },
    { event: "done", data: { conversation: "open", contact: true } },
  ])("rejects what the contract does not know (%j)", (event) => {
    expect(chatEventSchema.safeParse(event).success).toBe(false);
  });
});

describe("the answers without a stream", () => {
  it("have the contract's status codes", () => {
    expect(CHAT_STATUS).toEqual({
      stream: 200,
      refused: 400,
      invalidMessage: 422,
      limitReached: 429,
      unavailable: 503,
    });
  });

  it.each(["visitor", "site"])("say which limit is reached (%s)", (limit) => {
    const body = { detail: "Limit reached", limit };
    expect(chatLimitResponseSchema.parse(body)).toEqual(body);
  });

  it("know no other limit", () => {
    const body = { detail: "Limit reached", limit: "country" };
    expect(chatLimitResponseSchema.safeParse(body).success).toBe(false);
  });

  it("the challenge is fetched under /api/chat", () => {
    expect(CHAT_CHALLENGE_URL).toBe("/api/chat/challenge");
  });
});
