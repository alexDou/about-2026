import type { z } from "zod";
import type { THumanCheck } from "@/app/human-check";
import type { chatRequestSchema, chatStateSchema } from "./schema";

export type TChatState = z.infer<typeof chatStateSchema>;

/** What the Worker sends the Agent. Never the human check or the Visitor's IP address. */
export type TAgentRequest = Pick<z.infer<typeof chatRequestSchema>, "message" | "state">;

/** The part of `fetch` the Agent client uses. */
export type TFetch = (url: string, init: RequestInit) => Promise<Response>;

/** `url` has no path. `fetch` is where a sign-in belongs: the client itself does not sign in. */
export type TAgentSettings = { readonly fetch: TFetch; readonly url: string };

/** The AI Agent behind Chat. */
export type TAgent = {
  /** The answer's server-sent events, cut anywhere, or null when there is no answer. */
  readonly ask: (request: TAgentRequest) => Promise<ReadableStream<Uint8Array> | null>;
  /** Starts the Agent if it sleeps. Never throws. */
  readonly wake: () => Promise<void>;
};

export type TChatDependencies = {
  readonly humanCheck: THumanCheck;
  readonly agent: TAgent;
  /** Checks the signed state of a Conversation. */
  readonly chatStateKey: string;
  readonly now: () => Date;
  /** Runs work that the response does not wait for. */
  readonly runInBackground: (work: Promise<unknown>) => void;
};

/** What one read of the Agent's stream gives. No piece: the stream is over. */
export type TPiece = { readonly piece?: Uint8Array; readonly isBroken: boolean };
