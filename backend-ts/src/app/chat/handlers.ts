// `GET /api/chat/challenge` and `POST /api/chat`. Nothing is stored: the message is checked, then the
// Agent's answer is streamed.

import { errorResponse, readJson } from "@/app/http";
import { challengeResponse } from "@/app/human-check";
import { CHAT_STATUS, CONVERSATION_MAX_MESSAGES, UNRELATED_MAX } from "./config";
import { relay } from "./relay";
import { chatAccessSchema, chatRequestSchema } from "./schema";
import { readState } from "./state";
import type { TChatDependencies, TChatState } from "./types";

/** The Panel asks for the challenge when it opens, so the Agent can start before the first message. */
export async function getChatChallenge(
  _request: Request,
  { humanCheck, agent, runInBackground }: TChatDependencies,
): Promise<Response> {
  runInBackground(agent.wake());
  return challengeResponse(humanCheck);
}

/** The order: human check or state, message, Agent. A bot learns nothing about the field rules. */
export async function postMessage(
  request: Request,
  dependencies: TChatDependencies,
): Promise<Response> {
  const body = await readJson(request);
  const refusal = await findRefusal(body, dependencies);
  if (refusal) {
    console.warn(`Chat message refused: ${refusal}`);
    return errorResponse(CHAT_STATUS.refused, refusal);
  }
  const chat = chatRequestSchema.safeParse(body);
  if (!chat.success) {
    // Not logged: the message is the Visitor's.
    return errorResponse(CHAT_STATUS.invalidMessage, "Invalid message");
  }
  const { message, state } = chat.data;
  const answer = await dependencies.agent.ask({ message, state });
  if (!answer) {
    return errorResponse(CHAT_STATUS.unavailable, "The Agent is unavailable");
  }
  return new Response(relay(answer), {
    status: CHAT_STATUS.stream,
    headers: { "content-type": "text/event-stream", "cache-control": "no-store" },
  });
}

/** Why the message is not let in, or null. */
async function findRefusal(
  body: unknown,
  { humanCheck, chatStateKey, now }: TChatDependencies,
): Promise<string | null> {
  const { data: access } = chatAccessSchema.safeParse(body);
  if (!access) {
    return "Invalid request";
  }
  if (access.state !== undefined) {
    return canGoOn(readState(access.state, chatStateKey, now())) ? null : "Invalid state";
  }
  if (access.altcha === undefined || !(await humanCheck.verify(access.altcha))) {
    return "Human check failed";
  }
  return null;
}

/** Whether the Conversation is neither closed nor full. */
function canGoOn(state: TChatState | null): boolean {
  return (
    state !== null && state.unrelated < UNRELATED_MAX && state.messages < CONVERSATION_MAX_MESSAGES
  );
}
