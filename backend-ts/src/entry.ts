// The Worker's entry (ADR 0010): the only module that reads the Worker's environment. It builds what
// the handlers need and passes the request to the route table.

import { createAgent } from "@/app/chat";
import { type TEmailBinding, createMailer } from "@/app/contact";
import { type UsedNonces, createHumanCheck } from "@/app/human-check";
import { type TDependencies, dispatch } from "@/app/routes";

// Cloudflare finds a Durable Object's class among the exports of the entry.
export { UsedNonces } from "@/app/human-check";

/** One object for the whole site: a nonce used for Contact is used for Chat too. */
const USED_NONCES_NAME = "site";

/** Bindings, variables and secrets. Only the routes that need a missing one fail. */
export type TEnv = {
  readonly EMAIL: TEmailBinding;
  readonly USED_NONCES: DurableObjectNamespace<UsedNonces>;
  readonly AGENT_URL?: string;
  readonly MAIL_FROM?: string;
  readonly MAIL_TO?: string;
  readonly ALTCHA_HMAC_KEY?: string;
  readonly CHAT_STATE_HMAC_KEY?: string;
};

function now(): Date {
  return new Date();
}

function createDependencies(env: TEnv, context: ExecutionContext): TDependencies {
  return {
    mailer: createMailer({
      binding: env.EMAIL,
      from: env.MAIL_FROM ?? "",
      to: env.MAIL_TO ?? "",
    }),
    humanCheck: createHumanCheck({
      hmacKey: env.ALTCHA_HMAC_KEY ?? "",
      now,
      useNonce: async (nonce, expiresAt) =>
        env.USED_NONCES.getByName(USED_NONCES_NAME).use(nonce, expiresAt),
    }),
    agent: createAgent({
      fetch: async (url, init) => fetch(url, init),
      url: (env.AGENT_URL ?? "").replace(/\/$/u, ""),
    }),
    chatStateKey: env.CHAT_STATE_HMAC_KEY ?? "",
    now,
    runInBackground: (work) => context.waitUntil(work),
  };
}

export default {
  fetch: async (request, env, context) => dispatch(request, createDependencies(env, context)),
} satisfies ExportedHandler<TEnv>;
