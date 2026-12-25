import { act, fireEvent, render, screen, within } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { fetchHealth } from "@/services/api";
import { resetHealth } from "../../../api-status";
import { ChatPanel } from "..";
import type { TChatPanelContent } from "..";

vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  fetchHealth: vi.fn<typeof fetchHealth>(),
}));
const fetchHealthMock = vi.mocked(fetchHealth);

const CONTENT: TChatPanelContent = {
  conversation: "chat.conversation.label",
  senders: { agent: "chat.sender.agent", visitor: "chat.sender.visitor" },
  starters: {
    label: "chat.starter.label",
    questions: [
      "chat.starter.best",
      "chat.starter.role",
      "chat.starter.newProject",
      "chat.starter.rewrite",
      "chat.starter.languages",
    ],
  },
  input: {
    label: "chat.input.label",
    counter: "chat.input.counter",
    send: "chat.input.send",
  },
};

const renderPanel = () =>
  render(ChatPanel, { props: { content: CONTENT }, wrapper: intlWrapper() });

const conversation = () => screen.queryByRole("list", { name: "Conversation" });
const messages = () => within(conversation()!).getAllByRole("listitem");
const input = () => screen.getByRole("textbox", { name: "What do you want to know?" });
const starters = () => screen.queryByRole("group", { name: "Starter questions" });
const starterButtons = () => within(starters()!).getAllByRole("button");

beforeEach(() => {
  fetchHealthMock.mockReturnValue(new Promise(() => {}));
});
afterEach(() => {
  resetHealth();
  vi.restoreAllMocks();
});

describe("ChatPanel", () => {
  it("opens without any message", () => {
    renderPanel();
    expect(conversation()).not.toBeInTheDocument();
  });

  it("puts the Starter questions under the input", () => {
    renderPanel();
    expect(input().compareDocumentPosition(starters()!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("offers three different Starter questions", () => {
    renderPanel();
    const texts = starterButtons().map((button) => button.textContent);
    expect(texts).toHaveLength(3);
    expect(new Set(texts).size).toBe(3);
  });

  it("picks other Starter questions for other random numbers", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const { unmount } = renderPanel();
    const first = starterButtons().map((button) => button.textContent);
    unmount();
    random.mockReturnValue(0.99);
    renderPanel();
    expect(starterButtons().map((button) => button.textContent)).not.toEqual(first);
  });

  it("sends a clicked Starter question as the Visitor's message, and the questions disappear", () => {
    renderPanel();
    const [button] = starterButtons();
    const question = button!.textContent;
    fireEvent.click(button!);
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toHaveTextContent(`You: ${question}`);
    expect(starters()).not.toBeInTheDocument();
  });

  it("moves the focus from a clicked Starter question, which disappears, to the input", () => {
    renderPanel();
    fireEvent.click(starterButtons()[0]!);
    expect(input()).toHaveFocus();
  });

  it("adds what is typed to the Conversation, and the Starter questions disappear", () => {
    renderPanel();
    fireEvent.input(input(), { target: { value: "Does Alex know Rust?" } });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toHaveTextContent("You: Does Alex know Rust?");
    expect(starters()).not.toBeInTheDocument();
  });

  it("gives its place to the offline note while the backend is down", async () => {
    fetchHealthMock.mockRejectedValue(new TypeError("network"));
    renderPanel();
    await act(async () => {});
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
