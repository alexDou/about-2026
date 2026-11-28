import { render, screen } from "@octanejs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import type { MessageId } from "@/i18n";
import { TakeoverCards } from "..";
import type { TakeoverCardsProps } from "../types";

const takeover = (id: string, group: "ai" | "backend") => ({
  id,
  group,
  title: `what-i-do.takeover.${id}.title` as MessageId,
  description: `what-i-do.takeover.${id}.description` as MessageId,
});

const PROPS: TakeoverCardsProps = {
  groups: [
    { id: "ai", name: "what-i-do.group.ai.name" as MessageId },
    { id: "backend", name: "what-i-do.group.backend.name" as MessageId },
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

afterEach(() => {
  vi.restoreAllMocks();
});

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

  it("deals the cards in a random order when it opens", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    renderCards();
    expect(titles()).toEqual(["MCP servers", "RESTful APIs", "GraphQL APIs", "AI features"]);
  });

  it("deals another order on another opening", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const first = renderCards();
    const dealt = titles();
    first.unmount();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    renderCards();
    expect(titles()).not.toEqual(dealt);
  });
});
