import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import type { Locator } from "@playwright/test";
import type { PortfolioWorld } from "../support/world.ts";

const LIGHT_SURFACE = "rgb(209, 220, 217)";
const DARK_TEXT = "rgb(37, 54, 58)";

const conversation = (world: PortfolioWorld) =>
  world.page.getByRole("list", { name: "Conversation" });
const messages = (world: PortfolioWorld) => conversation(world).getByRole("listitem");
const input = (world: PortfolioWorld) =>
  world.page.getByRole("textbox", { name: "What do you want to know?" });
const starters = (world: PortfolioWorld) =>
  world.page.getByRole("group", { name: "Starter questions" }).getByRole("button");
/** The chat's surface: the last block of the page, after the heading and the offline note. */
const surface = (world: PortfolioWorld) => world.page.locator("main section > div").last();

const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error("Not on screen");
  return found;
};

Then("the chat stands on the light surface, with dark text", async function (this: PortfolioWorld) {
  await expect(surface(this)).toHaveCSS("background-color", LIGHT_SURFACE);
  await expect(surface(this)).toHaveCSS("color", DARK_TEXT);
});

Then(
  "the chat's input stands in the lower half of the window, in view",
  async function (this: PortfolioWorld) {
    await expect(input(this)).toBeInViewport({ ratio: 1 });
    const field = await box(input(this));
    expect(field.y).toBeGreaterThan(this.page.viewportSize()!.height / 2);
  },
);

Then("the page is no wider than the window", async function (this: PortfolioWorld) {
  const { scroll, client } = await this.page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
});

Then("the chat is centred under the page heading", async function (this: PortfolioWorld) {
  const chat = await box(surface(this));
  const heading = await box(this.page.getByRole("heading", { level: 1 }));
  expect(chat.x + chat.width / 2).toBeCloseTo(heading.x + heading.width / 2, 0);
  expect(chat.y).toBeGreaterThan(heading.y + heading.height);
});

Then("the chat is as wide as the window", async function (this: PortfolioWorld) {
  const chat = await box(surface(this));
  expect(chat.x).toBeCloseTo(0, 0);
  expect(chat.width).toBeCloseTo(this.page.viewportSize()!.width, 0);
});

Then(
  /^the Conversation holds (\d+) messages?$/,
  async function (this: PortfolioWorld, count: string) {
    await expect(messages(this)).toHaveCount(Number(count));
  },
);

Then(
  "the greeting {string} stands between the page heading and the chat",
  async function (this: PortfolioWorld, text: string) {
    const heading = await box(this.page.getByRole("heading", { level: 1 }));
    const greeting = await box(this.page.getByText(text));
    const chat = await box(surface(this));
    expect(greeting.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    expect(chat.y).toBeGreaterThanOrEqual(greeting.y + greeting.height);
  },
);

Then("message {int} shows two lines", async function (this: PortfolioWorld, number: number) {
  const text = messages(this)
    .nth(number - 1)
    .getByRole("paragraph");
  expect((await text.innerText()).split("\n")).toHaveLength(2);
});

Then("{int} Starter questions are offered", async function (this: PortfolioWorld, count: number) {
  await expect(starters(this)).toHaveCount(count);
});

Then(
  "the Starter questions stand under the chat's input, in view",
  async function (this: PortfolioWorld) {
    const field = await box(input(this));
    const question = await box(starters(this).first());
    expect(question.y).toBeGreaterThanOrEqual(field.y + field.height);
    await expect(starters(this).last()).toBeInViewport({ ratio: 1 });
  },
);

Then(
  "{int} separators show between the Starter questions",
  async function (this: PortfolioWorld, count: number) {
    await expect(starters(this).first()).toBeVisible();
    const separators = this.page
      .getByRole("group", { name: "Starter questions" })
      .getByText("⦁")
      .filter({ visible: true });
    await expect(separators).toHaveCount(count);
  },
);

Then("each Starter question stands under the one before", async function (this: PortfolioWorld) {
  await expect(starters(this)).toHaveCount(3);
  const [first, second, third] = [
    await box(starters(this).nth(0)),
    await box(starters(this).nth(1)),
    await box(starters(this).nth(2)),
  ];
  expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(third.y).toBeGreaterThanOrEqual(second.y + second.height);
});

When("I click the first Starter question", async function (this: PortfolioWorld) {
  await starters(this).first().click();
});

Then(
  "message {int} stands at the chat's right",
  async function (this: PortfolioWorld, number: number) {
    const list = await box(conversation(this));
    const visitor = await box(messages(this).nth(number - 1));
    expect(visitor.x + visitor.width).toBeCloseTo(list.x + list.width, 0);
    expect(visitor.x).toBeGreaterThan(list.x);
  },
);

When("I press Tab until the chat's input has focus", async function (this: PortfolioWorld) {
  await expect(input(this)).toBeVisible();
  const focused = () => input(this).evaluate((el) => el === document.activeElement);
  // Stripes and the close button come first: far fewer than 20 stops.
  for (let stop = 0; stop < 20 && !(await focused()); stop++) await this.page.keyboard.press("Tab");
  await expect(input(this)).toBeFocused();
});

When(
  "I type {string}, a new line and {string} into the chat",
  async function (this: PortfolioWorld, first: string, second: string) {
    await this.page.keyboard.type(first);
    await this.page.keyboard.press("Shift+Enter");
    await this.page.keyboard.type(second);
  },
);

When("I send {int} chat messages", async function (this: PortfolioWorld, count: number) {
  for (let number = 1; number <= count; number++) {
    await input(this).fill(`Message ${number}`);
    await input(this).press("Enter");
    // The next message waits for this one's answer.
    await expect(messages(this)).toHaveCount(number * 2);
    await expect(this.page.getByRole("button", { name: "Send" })).toBeEnabled();
  }
});

Then("the page is taller than the window", async function (this: PortfolioWorld) {
  const { scroll, client } = await this.page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    client: document.documentElement.clientHeight,
  }));
  expect(scroll).toBeGreaterThan(client);
});

Then(
  "the chat's input stays in view while the Conversation scrolls",
  async function (this: PortfolioWorld) {
    // The middle of the Conversation, so that there is more of it above and below the window.
    await messages(this).nth(10).scrollIntoViewIfNeeded();
    await expect(input(this)).toBeInViewport({ ratio: 1 });
    const chat = await box(surface(this));
    const field = await box(input(this));
    const window = this.page.viewportSize()!;
    expect(chat.y + chat.height).toBeGreaterThan(window.height);
    expect(field.y + field.height).toBeLessThanOrEqual(window.height);
    expect(field.y).toBeGreaterThan(window.height / 2);
  },
);

When("I scroll to the top of the page", async function (this: PortfolioWorld) {
  await this.page.evaluate(() => window.scrollTo(0, 0));
});

/** The lower edge of a message is in the window and not behind the input. */
const endInView = (world: PortfolioWorld, nr: number) =>
  expect(async () => {
    const message = await box(messages(world).nth(nr - 1));
    const field = await box(input(world));
    expect(message.y + message.height).toBeGreaterThan(0);
    expect(message.y + message.height).toBeLessThanOrEqual(field.y);
  }).toPass({ timeout: 5000 });

Then(
  "message {int} stands in view above the chat's input",
  async function (this: PortfolioWorld, nr: number) {
    await endInView(this, nr);
  },
);

Then(
  "the end of message {int} stands in view above the chat's input",
  async function (this: PortfolioWorld, nr: number) {
    await expect(messages(this)).toHaveCount(nr);
    await endInView(this, nr);
  },
);

When("I type {int} characters into the chat", async function (this: PortfolioWorld, count: number) {
  await input(this).focus();
  await this.page.keyboard.insertText("x".repeat(count));
});

Then("the chat's input has focus and is empty", async function (this: PortfolioWorld) {
  await expect(input(this)).toBeFocused();
  await expect(input(this)).toHaveValue("");
});

Then("there is no chat", async function (this: PortfolioWorld) {
  await expect(input(this)).toHaveCount(0);
  await expect(conversation(this)).toHaveCount(0);
});
