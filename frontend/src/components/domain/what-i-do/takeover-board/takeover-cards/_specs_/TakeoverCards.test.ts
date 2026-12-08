import { fireEvent, render, screen, within } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { TakeoverCards } from "..";
import type { TTakeoverCardsProps } from "../types";

const takeover = (id: string, group: "ai" | "backend") => ({
  id,
  group,
  title: `what-i-do.takeover.${id}.title` as TMessageId,
  description: `what-i-do.takeover.${id}.description` as TMessageId,
});

const PROPS: TTakeoverCardsProps = {
  deal: 0,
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

const renderCards = () => render(TakeoverCards, { props: PROPS, wrapper: intlWrapper(MESSAGES) });

const titles = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);

describe("TakeoverCards", () => {
  it("is one list with a card for every Takeover", () => {
    renderCards();
    const list = screen.getByRole("list");
    expect(list.children).toHaveLength(PROPS.takeovers.length);
    expect(titles().toSorted()).toEqual(IN_ORDER.toSorted());
  });

  it("names each card's group", () => {
    renderCards();
    expect(screen.getAllByText("AI")).toHaveLength(2);
    expect(screen.getAllByText("Backend")).toHaveLength(2);
  });

  it("shows the cards in the order it is given", () => {
    renderCards();
    expect(titles()).toEqual(IN_ORDER);
  });
});

const cardOf = (title: string) => screen.getByRole("heading", { name: title }).closest("li")!;
const tap = (title: string) =>
  fireEvent(
    cardOf(title).firstElementChild!,
    new PointerEvent("click", { bubbles: true, pointerType: "touch" }),
  );

describe("TakeoverCards held open", () => {
  it("holds several cards at once, each by its own tap", () => {
    renderCards();
    tap("AI features");
    tap("RESTful APIs");
    expect(cardOf("AI features")).toHaveClass("takeover-card--open");
    expect(cardOf("RESTful APIs")).toHaveClass("takeover-card--open");
    expect(cardOf("MCP servers")).not.toHaveClass("takeover-card--open");
  });

  it("lets one held card go without touching the others", () => {
    renderCards();
    tap("AI features");
    tap("RESTful APIs");
    fireEvent.keyDown(within(cardOf("AI features")).getByRole("button", { hidden: true }), {
      key: "Escape",
    });
    expect(cardOf("AI features")).not.toHaveClass("takeover-card--open");
    expect(cardOf("RESTful APIs")).toHaveClass("takeover-card--open");
  });
});
