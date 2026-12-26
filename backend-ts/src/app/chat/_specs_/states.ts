// Signs states for the tests, as the Agent does.

import { createHmac } from "node:crypto";
import { STATE_KEY } from "@/app/_specs_/mocks";

export const FIELDS = {
  version: 1,
  conversationId: "abc",
  expiresAt: 1_798_200_000,
  messages: 1,
  unrelated: 0,
  turns: [],
};

/** A token with a right signature, whatever it carries. */
export function sign(payload: unknown, key = STATE_KEY): string {
  const raw = payload instanceof Uint8Array ? payload : Buffer.from(JSON.stringify(payload));
  const encoded = Buffer.from(raw).toString("base64url");
  return `${encoded}.${createHmac("sha256", key).update(encoded).digest("base64url")}`;
}

/** The state of an open Conversation, except for the given fields. */
export function signState(fields: Record<string, unknown> = {}, key = STATE_KEY): string {
  return sign({ ...FIELDS, ...fields }, key);
}
