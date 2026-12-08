import { act, fireEvent, render, screen, within } from "@octanejs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { TakeoverBoard } from "..";
import type { TTakeoverBoardProps } from "../types";

const takeover = (id: string, group: "ai" | "backend") => ({
  id,
  group,
  title: `what-i-do.takeover.${id}.title` as TMessageId,
  description: `what-i-do.takeover.${id}.description` as TMessageId,
});

const PROPS: TTakeoverBoardProps = {
  groups: [
    { id: "ai", name: "what-i-do.group.ai.name" as TMessageId },
    { id: "backend", name: "what-i-do.group.backend.name" as TMessageId },
  ],
  takeovers: [
    takeover("aiFeatures", "ai"),
    takeover("mcpServers", "ai"),
    takeover("restfulApis", "backend"),
    takeover("graphqlApis", "backend"),
  ],
};

const IN_ORDER = ["AI features", "MCP servers", "RESTful APIs", "GraphQL APIs"];

const MESSAGES = {
  "what-i-do.takeover.aiFeatures.title": IN_ORDER[0]!,
  "what-i-do.takeover.mcpServers.title": IN_ORDER[1]!,
  "what-i-do.takeover.restfulApis.title": IN_ORDER[2]!,
  "what-i-do.takeover.graphqlApis.title": IN_ORDER[3]!,
};

const renderBoard = () => render(TakeoverBoard, { props: PROPS, wrapper: intlWrapper(MESSAGES) });

const titles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const cardOf = (title: string) => screen.getByRole("heading", { name: title }).closest("li")!;
const tap = (title: string) =>
  fireEvent(
    cardOf(title).firstElementChild!,
    new PointerEvent("click", { bubbles: true, pointerType: "touch" }),
  );
const follows = (a: Node, b: Node) =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING;
const shuffle = () => act(() => fireEvent.click(screen.getByRole("button", { name: "Shuffle" })));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("TakeoverBoard", () => {
  it("has Shuffle on the left of Copy takeovers, above the cards", () => {
    renderBoard();
    const shuffleButton = screen.getByRole("button", { name: "Shuffle" });
    const copy = screen.getByRole("button", { name: "Copy takeovers" });
    const cards = screen.getByRole("list");
    expect(follows(shuffleButton, copy)).toBeTruthy();
    expect(follows(copy, cards)).toBeTruthy();
  });

  it("deals the cards in a random order when it opens", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderBoard();
    expect(titles()).toEqual(["MCP servers", "RESTful APIs", "GraphQL APIs", "AI features"]);
  });

  it("shows a card for every Takeover", () => {
    renderBoard();
    expect(screen.getByRole("list").children).toHaveLength(PROPS.takeovers.length);
  });
});

describe("TakeoverBoard Shuffle", () => {
  it("puts the cards in a new order, none lost", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderBoard();
    const before = titles();
    await shuffle();
    expect(titles()).not.toEqual(before);
    expect(titles().toSorted()).toEqual(IN_ORDER.toSorted());
  });

  it("changes the order even when the draw would keep it", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    renderBoard();
    const before = titles();
    await shuffle();
    expect(titles()).not.toEqual(before);
  });

  it("turns every held card back to its front", async () => {
    renderBoard();
    tap("AI features");
    tap("RESTful APIs");
    expect(cardOf("AI features")).toHaveClass("takeover-card--open");
    await shuffle();
    for (const title of IN_ORDER) expect(cardOf(title)).not.toHaveClass("takeover-card--open");
  });

  it("gives every card its front again: a button to reach with Tab", async () => {
    renderBoard();
    tap("AI features");
    await shuffle();
    for (const title of IN_ORDER) {
      expect(within(cardOf(title)).getAllByRole("button")[0]).toBeInTheDocument();
      expect(cardOf(title).firstElementChild).toHaveAttribute("role", "button");
    }
  });

  it("shuffles again at the next click", async () => {
    renderBoard();
    const first = titles();
    await shuffle();
    const second = titles();
    await shuffle();
    expect(second).not.toEqual(first);
    expect(titles()).not.toEqual(second);
  });

  it("deals twice for two clicks that come before a render", async () => {
    renderBoard();
    const first = titles();
    await act(() => {
      const button = screen.getByRole("button", { name: "Shuffle" });
      fireEvent.click(button);
      fireEvent.click(button);
    });
    expect(titles().toSorted()).toEqual(IN_ORDER.toSorted());
    expect(titles()).not.toEqual(first);
  });
});
