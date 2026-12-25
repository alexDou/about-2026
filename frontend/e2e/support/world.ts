import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  setDefaultTimeout,
  setWorldConstructor,
  World,
} from "@cucumber/cucumber";
import { chromium, webkit } from "@playwright/test";
import type {
  Browser,
  BrowserContext,
  BrowserContextOptions,
  Download,
  Page,
} from "@playwright/test";
import { startStaticServer } from "./static-server.ts";
import type { TStaticServer } from "./static-server.ts";

setDefaultTimeout(30_000);

let server: TStaticServer;
let browser: Browser;
let baseUrl: string;

/** A View Transition as `motion.steps.ts` records it in the page. */
export type TRecordedTransition = {
  types: string[];
  animations: { pseudo: string; duration: number; delay: number; easing: string }[];
  /** The opacity of every old snapshot, while the transition plays. */
  oldOpacities: number[];
  /** Set once `ready` settled: recorded, or skipped. */
  ready?: boolean;
  /** Why the browser skipped it, when it did. */
  skipped?: string;
  /** Why recording it threw, when it did. */
  failed?: string;
};

export class PortfolioWorld extends World {
  context!: BrowserContext;
  page!: Page;
  fetchedText = "";
  /** The last download a scenario triggered (`about.steps.ts`). */
  download?: Download;
  /** How many recorded View Transitions the scenario has checked, and the last one. */
  transitionsSeen = 0;
  transition?: TRecordedTransition;
  /** How many times the stubbed backend has answered (`offline.steps.ts`). */
  apiAnswers = 0;
  /** The bodies of the Contact requests the stubbed backend received (`contact.steps.ts`). */
  contactRequests: unknown[] = [];
  /** The bodies of the chat messages the stubbed backend received (`conversation.steps.ts`). */
  chatRequests: { message: string; altcha?: string; state?: string }[] = [];
  /** The titles of the What I do cards in the order a scenario noted them (`what-i-do.steps.ts`). */
  cardOrder: string[] = [];
  /** WebKit, Safari's engine, once a scenario asked for it. */
  safari?: Browser;

  /**
   * Swaps the scenario's context (and page) for one made from `options`, in Chromium or, for
   * Safari's behaviour, in WebKit. Motion stays reduced unless the options say otherwise.
   */
  async reopen(options: BrowserContextOptions, engine: "chromium" | "webkit" = "chromium") {
    await this.context.close();
    if (engine === "webkit") this.safari ??= await webkit.launch();
    this.context = await (engine === "webkit" ? this.safari! : browser).newContext({
      reducedMotion: "reduce",
      ...options,
    });
    this.page = await this.context.newPage();
  }

  url(path = "/"): string {
    return new URL(path, baseUrl).href;
  }
}

setWorldConstructor(PortfolioWorld);

// Serves the production build (`rspack build` runs first via `pnpm e2e`).
BeforeAll(async function () {
  server = await startStaticServer();
  baseUrl = server.url;
  browser = await chromium.launch();
});

AfterAll(async function () {
  await browser?.close();
  await server?.close();
});

Before(async function (this: PortfolioWorld) {
  // Explore unfolds on every mount, so measuring scenarios would catch the Panels mid-flight.
  // Reduced motion shows the end state at once; scenarios about the unfold accept motion.
  this.context = await browser.newContext({ reducedMotion: "reduce" });
  this.page = await this.context.newPage();
});

After(async function (this: PortfolioWorld) {
  await this.context?.close();
  await this.safari?.close();
});
