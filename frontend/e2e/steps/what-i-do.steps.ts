import { Given, Then, When } from "@cucumber/cucumber";
import type { DataTable } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import type { BrowserContextOptions, Locator } from "@playwright/test";
import { takeoverTexts } from "../support/messages.ts";
import type { PortfolioWorld } from "../support/world.ts";

const ORDINALS = { first: 0, second: 1 } as const;
type TOrdinal = keyof typeof ORDINALS;

/** A phone-sized screen with a finger: `(hover: none)` holds, so the cards show "See details". */
const TOUCH_SCREEN = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

/** Every card: a list item with the Takeover's title in its front. */
const cards = (world: PortfolioWorld): Locator => world.page.locator("li:has(> div > h2)");
const card = (world: PortfolioWorld, ordinal: TOrdinal): Locator =>
  cards(world).nth(ORDINALS[ordinal]);
const front = (of: Locator): Locator => of.locator(":scope > div").first();
const back = (of: Locator): Locator => of.locator(":scope > div").nth(1);
const button = (of: Locator, name: string): Locator =>
  of.getByRole("button", { name, exact: true });

const titles = (world: PortfolioWorld): Promise<string[]> =>
  cards(world).locator("h2").allTextContents();

Given("the visitor uses a touch screen", async function (this: PortfolioWorld) {
  await this.reopen(TOUCH_SCREEN);
});

/** What a host without WebKit's system libraries or browser build says when it cannot start it. */
const WEBKIT_MISSING = /missing dependencies|Executable doesn't exist/;

/**
 * Safari's engine. A host that cannot start WebKit skips the scenario and says so, so a green run
 * there is not read as a Safari check. Set `REQUIRE_WEBKIT=1` (CI) to fail instead.
 */
async function useSafari(world: PortfolioWorld, options: BrowserContextOptions) {
  try {
    await world.reopen(options, "webkit");
  } catch (error) {
    const reason = String(error);
    if (process.env.REQUIRE_WEBKIT || !WEBKIT_MISSING.test(reason)) throw error;
    world.log(`WebKit cannot start here, Safari scenario skipped: ${reason.slice(0, 200)}`);
    return "skipped";
  }
}

/**
 * The branch Safari takes, checked in Chromium too. A mouse over a card turns it, so a real mouse
 * click never lands on the front; this is the event sequence itself: a pointerdown of the given
 * type, then a click that is a plain `MouseEvent` (no `pointerType`), as Safari sends.
 */
When(
  "a {word} presses the {word} card's front and the click has no pointer type",
  async function (this: PortfolioWorld, pointerType: string, ordinal: TOrdinal) {
    await front(card(this, ordinal)).evaluate((el, type) => {
      el.dispatchEvent(new PointerEvent("pointerdown", { pointerType: type, bubbles: true }));
      el.dispatchEvent(new MouseEvent("click", { detail: 1, bubbles: true }));
    }, pointerType);
  },
);

Given("the visitor uses Safari with a mouse", async function (this: PortfolioWorld) {
  return useSafari(this, { viewport: { width: 1280, height: 800 } });
});

Given("the visitor uses Safari on a touch screen", async function (this: PortfolioWorld) {
  return useSafari(this, TOUCH_SCREEN);
});

When("I hover the {word} card", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await card(this, ordinal).hover();
});

When("I move the mouse away", async function (this: PortfolioWorld) {
  await this.page.mouse.move(0, 0);
});

When(
  "I click {string} on the {word} card",
  async function (this: PortfolioWorld, name: string, ordinal: TOrdinal) {
    await button(card(this, ordinal), name).click();
  },
);

When(
  "I tap {string} on the {word} card",
  async function (this: PortfolioWorld, name: string, ordinal: TOrdinal) {
    await button(card(this, ordinal), name).tap();
  },
);

When("I tap the {word} card", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await front(card(this, ordinal)).tap();
});

// Forced: a mouse over the card turns it, and the click is the Visitor's, wherever it lands.
When(
  "I click the {word} card with the mouse",
  async function (this: PortfolioWorld, ordinal: TOrdinal) {
    await front(card(this, ordinal)).click({ force: true });
  },
);

When("I tab to the {word} card", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  const target = front(card(this, ordinal));
  // Shuffle and Copy takeovers come first in the tab order.
  for (let presses = 0; presses < 6; presses += 1) {
    await this.page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab never reached the ${ordinal} card`);
});

When("I press Enter", async function (this: PortfolioWorld) {
  await this.page.keyboard.press("Enter");
});

When("I note the order of the cards", async function (this: PortfolioWorld) {
  this.cardOrder = await titles(this);
});

Then("every Takeover is dealt as a card", async function (this: PortfolioWorld) {
  await expect(cards(this)).toHaveCount((await takeoverTexts()).length);
});

Then("every card shows its group and its title", async function (this: PortfolioWorld) {
  const dealt = (await titles(this)).sort();
  expect(dealt).toEqual((await takeoverTexts()).map(({ title }) => title).sort());
  for (const group of await cards(this).locator(":scope > div > span").allTextContents())
    expect(group.trim()).not.toBe("");
  await expect(cards(this).locator(":scope > div > span")).toHaveCount(dealt.length);
});

Then("the cards belong to these groups:", async function (this: PortfolioWorld, table: DataTable) {
  const names = new Set(await cards(this).locator(":scope > div > span").allTextContents());
  expect([...names].sort()).toEqual(table.raw().flat().sort());
});

Then("the {word} card shows its back", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await expect(back(card(this, ordinal))).not.toHaveAttribute("inert");
});

Then("the {word} card shows its front", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await expect(back(card(this, ordinal))).toHaveAttribute("inert");
});

/** A held card's front is no button: the card is not to be turned by the front any more. */
Then("the {word} card is held", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await expect(front(card(this, ordinal))).not.toHaveAttribute("role");
  await expect(button(card(this, ordinal), "Unpin")).toBeVisible();
});

Then("the {word} card is not held", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await expect(front(card(this, ordinal))).toHaveAttribute("role", "button");
});

Then(
  "the {string} button of the {word} card has focus",
  async function (this: PortfolioWorld, name: string, ordinal: TOrdinal) {
    await expect(button(card(this, ordinal), name)).toBeFocused();
  },
);

Then(
  "the {string} button of the {word} card is shown",
  async function (this: PortfolioWorld, name: string, ordinal: TOrdinal) {
    await expect(button(card(this, ordinal), name)).toBeVisible();
  },
);

Then("the {word} card's front has focus", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  await expect(front(card(this, ordinal))).toBeFocused();
});

Then(
  "the {word} card shows {string}",
  async function (this: PortfolioWorld, ordinal: TOrdinal, text: string) {
    await expect(front(card(this, ordinal)).getByText(text, { exact: true })).toBeVisible();
  },
);

Then(
  "the {word} card does not show {string}",
  async function (this: PortfolioWorld, ordinal: TOrdinal, text: string) {
    await expect(front(card(this, ordinal)).getByText(text, { exact: true })).toBeHidden();
  },
);

Then("no card is held", async function (this: PortfolioWorld) {
  await expect(cards(this).locator(':scope > div[role="button"]')).toHaveCount(
    (await takeoverTexts()).length,
  );
});

Then("every card shows its front", async function (this: PortfolioWorld) {
  await expect(cards(this).locator(":scope > div:nth-child(2)[inert]")).toHaveCount(
    (await takeoverTexts()).length,
  );
});

Then("the cards are in another order", async function (this: PortfolioWorld) {
  await expect.poll(() => titles(this)).not.toEqual(this.cardOrder);
  expect((await titles(this)).sort()).toEqual([...this.cardOrder].sort());
});

Then(
  "no face of the {word} card is turned",
  async function (this: PortfolioWorld, ordinal: TOrdinal) {
    await expect(front(card(this, ordinal))).toHaveCSS("transform", "none");
    await expect(back(card(this, ordinal))).toHaveCSS("transform", "none");
  },
);

// A half turn about the vertical axis: its matrix starts with -1.
Then("the {word} card's front is turned", async function (this: PortfolioWorld, ordinal: TOrdinal) {
  const target = front(card(this, ordinal));
  await expect
    .poll(() => target.evaluate((el) => getComputedStyle(el).transform))
    .toMatch(/^matrix3d\(-1,/);
});

Then(
  "the clipboard reads the Takeovers by group, in the groups' order:",
  async function (this: PortfolioWorld, table: DataTable) {
    const text = await this.page.evaluate(() => navigator.clipboard.readText());
    const lines = text.split("\n");
    const groups = table.raw().flat();

    // A group's name has no indent; a Takeover's title has two spaces; its text has four.
    expect(lines.filter((line) => !line.startsWith(" "))).toEqual(groups);

    const dealt = await cards(this).evaluateAll((items) =>
      items.map((item) => ({
        group: item.querySelector("span")!.textContent!,
        title: item.querySelector("h2")!.textContent!,
      })),
    );
    const takeovers = await takeoverTexts();

    let start = 0;
    for (const group of groups) {
      const next = lines.findIndex((line, index) => index > start && !line.startsWith(" "));
      const block = lines.slice(start + 1, next === -1 ? undefined : next);
      start = next;

      const expectedTitles = dealt.filter((card) => card.group === group).map((card) => card.title);
      const expectedLines = takeovers
        .filter(({ title }) => expectedTitles.includes(title))
        .flatMap(({ title, description, benefits }) => [
          `  ${title}`,
          `    ${description}`,
          ...(benefits === undefined ? [] : [`    Benefits: ${benefits}`]),
        ]);
      // The same Takeovers, each with its description and Benefits line, whatever the order.
      expect([...block].sort()).toEqual([...expectedLines].sort());
      expect(block.filter((line) => /^ {2}\S/.test(line)).sort()).toEqual(
        expectedTitles.map((title) => `  ${title}`).sort(),
      );
    }
  },
);

Then(
  "the sublabel of the Panel {string} counts the cards the Panel deals",
  async function (this: PortfolioWorld, name: string) {
    const sublabel = (await this.page.locator("p").first().textContent()) ?? "";
    const count = Number(/^(\d+) Takeovers$/.exec(sublabel)?.[1]);
    expect(count).toBeGreaterThan(0);
    await this.page.getByRole("link", { name, exact: true }).click();
    await expect(cards(this)).toHaveCount(count);
  },
);
