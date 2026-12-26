// The signed state of a Conversation (Unit 7.0): the browser holds it between messages, so earlier
// turns cannot be forged. The Visitor can read it but not change it. The Worker reads it before it
// calls the Agent, which signs it (`agent/src/app/chat/state.py`).
//
// A state is `<payload>.<signature>`, both base64url without padding: the payload is the JSON of the
// state, the signature an HMAC-SHA256 over the encoded payload.

import { createHmac, timingSafeEqual } from "node:crypto";
import { parseJson } from "@/app/http";
import { chatStateSchema } from "./schema";
import type { TChatState } from "./types";

/** The state, or null when it is changed, expired or of another version. */
export function readState(signed: string, key: string, now: Date): TChatState | null {
  if (!key) {
    throw new Error("CHAT_STATE_HMAC_KEY is not set");
  }
  const [payload = "", ...signature] = signed.split(".");
  if (!isSignedWith(key, payload, signature.join("."))) {
    return null;
  }
  const json = Buffer.from(payload, "base64url").toString("utf8");
  const { data } = chatStateSchema.safeParse(parseJson(json));
  return data && now.getTime() < data.expiresAt * 1000 ? data : null;
}

function isSignedWith(key: string, payload: string, signature: string): boolean {
  const given = Buffer.from(signature);
  const expected = Buffer.from(createHmac("sha256", key).update(payload).digest("base64url"));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
