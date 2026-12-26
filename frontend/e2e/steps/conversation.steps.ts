import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { API_ROUTES } from "../support/api.ts";
import { CHALLENGE, expectSolved } from "../support/human-check.ts";
import type { PortfolioWorld } from "../support/world.ts";

const event = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;
const delta = (text: string) => event("delta", { text });

const input = (world: PortfolioWorld) =>
  world.page.getByRole("textbox", { name: "What do you want to know?" });
const messages = (world: PortfolioWorld) =>
  world.page.getByRole("list", { name: "Conversation" }).getByRole("listitem");
/** What shows while an answer is awaited. */
const dots = (world: PortfolioWorld) => world.page.getByTestId("thinking-dots").locator("> *");
/** How many of the dots have an animation running. */
const movingDots = (world: PortfolioWorld) =>
  dots(world).evaluateAll(
    (all) =>
      all.filter((dot) =>
        dot.getAnimations().some((animation) => animation.playState === "running"),
      ).length,
  );

/** Answers every message with `events` and a new state, after `delay`. */
async function stubAnswers(
  world: PortfolioWorld,
  events: string,
  { conversation = "open", contact = false, delay = 0 } = {},
) {
  await world.page.route(API_ROUTES.chatChallenge, (route) => route.fulfill({ json: CHALLENGE }));
  await world.page.route(API_ROUTES.chat, async (route) => {
    world.chatRequests.push(
      route.request().postDataJSON() as PortfolioWorld["chatRequests"][number],
    );
    const state = `state-${world.chatRequests.length}`;
    await new Promise((resolve) => setTimeout(resolve, delay));
    await route.fulfill({
      contentType: "text/event-stream",
      body: events + event("done", { state, conversation, contact }),
    });
  });
}

Given("the Agent answers {string}", async function (this: PortfolioWorld, text: string) {
  await stubAnswers(this, delta(text));
});

Given(
  "the Agent answers {string} after {int} ms",
  async function (this: PortfolioWorld, text: string, delay: number) {
    await stubAnswers(this, delta(text), { delay });
  },
);

Given(
  "the Agent now answers with {int} lines after {int} ms",
  async function (this: PortfolioWorld, lines: number, delay: number) {
    const text = Array.from({ length: lines }, (_, i) => `Line ${i + 1}`).join("\n");
    await stubAnswers(this, delta(text), { delay });
  },
);

Given(
  "the Agent answers {string} and points to Contact",
  async function (this: PortfolioWorld, text: string) {
    await stubAnswers(this, delta(text), { contact: true });
  },
);

Given(
  "the Agent starts with {string} and the answer is withdrawn",
  async function (this: PortfolioWorld, text: string) {
    await stubAnswers(this, delta(text) + event("withdrawn", {}));
  },
);

Given("the Agent closes the Conversation", async function (this: PortfolioWorld) {
  await stubAnswers(this, "", { conversation: "closed" });
});

Given("the Agent is unavailable", async function (this: PortfolioWorld) {
  await this.page.route(API_ROUTES.chatChallenge, (route) => route.fulfill({ json: CHALLENGE }));
  await this.page.route(API_ROUTES.chat, (route) =>
    route.fulfill({ status: 503, json: { detail: "The Agent is unavailable" } }),
  );
});

When("I send the chat message {string}", async function (this: PortfolioWorld, text: string) {
  await input(this).fill(text);
  await input(this).press("Enter");
});

Then(
  "message {int} says {string}",
  async function (this: PortfolioWorld, nr: number, text: string) {
    await expect(messages(this).nth(nr - 1)).toContainText(text);
  },
);

const expectLatestQuestion = async (world: PortfolioWorld, nr: number) => {
  const asked = world.chatRequests.at(-1)?.message;
  expect(asked).toBeTruthy();
  await expect(
    messages(world)
      .nth(nr - 1)
      .getByRole("paragraph"),
  ).toHaveText(asked!);
};

Then(
  "the Agent's latest question is message {int}",
  async function (this: PortfolioWorld, nr: number) {
    await expectLatestQuestion(this, nr);
  },
);

Then(
  "the Agent's latest question is message {int}, sent with the state",
  async function (this: PortfolioWorld, nr: number) {
    await expectLatestQuestion(this, nr);
    const [before, latest] = this.chatRequests.slice(-2);
    expect(before?.state).toBeUndefined();
    expect(latest).toEqual({ message: latest?.message, state: "state-1" });
  },
);

When("I follow the chat's link {string}", async function (this: PortfolioWorld, name: string) {
  await messages(this).getByRole("link", { name }).click();
});

When(
  "I send the chat message {string} with the Send button",
  async function (this: PortfolioWorld, text: string) {
    await input(this).fill(text);
    await this.page.getByRole("button", { name: "Send" }).click();
  },
);

Then("the button {string} has focus", async function (this: PortfolioWorld, name: string) {
  await expect(this.page.getByRole("button", { name })).toBeFocused();
});

Then("the chat shows three dots", async function (this: PortfolioWorld) {
  await expect(dots(this)).toHaveCount(3);
  for (const dot of await dots(this).all()) await expect(dot).toBeVisible();
});

Then("the chat's dots are moving", async function (this: PortfolioWorld) {
  await expect.poll(() => movingDots(this)).toBe(3);
});

Then("the chat's dots stand still", async function (this: PortfolioWorld) {
  await expect(dots(this)).toHaveCount(3);
  expect(await movingDots(this)).toBe(0);
});

Then("the chat shows no dots", async function (this: PortfolioWorld) {
  await expect(dots(this)).toHaveCount(0);
});

Then("a screen reader hears {string}", async function (this: PortfolioWorld, text: string) {
  await expect(this.page.getByRole("status").filter({ hasText: text })).toHaveCount(1);
});

Then(
  "the first chat message carried a human check the browser solved, the second the state",
  async function (this: PortfolioWorld) {
    const [first, second, ...rest] = this.chatRequests;
    expect(rest).toEqual([]);
    expect(first).toEqual({ message: "One", altcha: first?.altcha });
    expectSolved(first?.altcha ?? "");
    expect(second).toEqual({ message: "Two", state: "state-1" });
  },
);

Then("there is no input in the chat", async function (this: PortfolioWorld) {
  await expect(input(this)).toHaveCount(0);
});

Then("the alert says {string}", async function (this: PortfolioWorld, text: string) {
  await expect(this.page.getByRole("alert")).toContainText(text);
});
