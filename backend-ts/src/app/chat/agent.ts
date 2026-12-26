// The Agent client: the only module that calls the Agent (`agent/`, on Cloud Run).

import { CHAT_STATUS, NO_ADDRESS } from "./config";
import type { TAgent, TAgentSettings } from "./types";

export function createAgent({ fetch, url }: TAgentSettings): TAgent {
  const chatUrl = `${url}/chat`;
  return {
    ask: async (request) => {
      try {
        const response = await fetch(chatUrl, {
          method: "POST",
          headers: { ...NO_ADDRESS, "content-type": "application/json" },
          body: JSON.stringify(request),
          redirect: "manual",
        });
        if (response.status === CHAT_STATUS.stream && response.body) {
          return response.body;
        }
        await response.body?.cancel();
        console.warn(`The Agent is unavailable: it answered ${response.status}`);
      } catch {
        console.warn("The Agent is unavailable: it cannot be reached");
      }
      return null;
    },

    // Any request starts the Agent, so this asks for nothing: `GET` answers 405.
    wake: async () => {
      try {
        const response = await fetch(chatUrl, { headers: NO_ADDRESS, redirect: "manual" });
        await response.body?.cancel();
      } catch {
        console.warn("The Agent was not woken");
      }
    },
  };
}
