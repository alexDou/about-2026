import { act, fireEvent, render, screen, within } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { routerWrapper } from "@/hooks/use-route";
import { intlWrapper } from "@/i18n";
import {
  CHAT_EVENT,
  CHAT_FAILED,
  fetchChatChallenge,
  fetchHealth,
  streamChatAnswer,
} from "@/services/api";
import type { TChallengeResponse, TChatAnswerPart } from "@/services/api";
import { solveChallenge } from "@/services/human-check";
import { resetHealth } from "../../../api-status";
import { startNewConversation } from "../../conversation";
import { ChatPanel } from "..";
import type { TChatPanelContent } from "..";

vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  fetchHealth: vi.fn<typeof fetchHealth>(),
  fetchChatChallenge: vi.fn<typeof fetchChatChallenge>(),
  streamChatAnswer: vi.fn<typeof streamChatAnswer>(),
}));
vi.mock("@/services/human-check", () => ({ solveChallenge: vi.fn<typeof solveChallenge>() }));
const fetchHealthMock = vi.mocked(fetchHealth);
const challengeMock = vi.mocked(fetchChatChallenge);
const answerMock = vi.mocked(streamChatAnswer);

const CONTENT: TChatPanelContent = {
  conversation: "chat.conversation.label",
  senders: { agent: "chat.sender.agent", visitor: "chat.sender.visitor" },
  thinking: "chat.thinking",
  refusal: "chat.refusal",
  contactLink: "chat.contactLink",
  notices: {
    closed: "chat.notice.closed",
    full: "chat.notice.full",
    expired: "chat.notice.expired",
    visitorLimit: "chat.notice.visitorLimit",
    unavailable: "chat.notice.unavailable",
    notSent: "chat.notice.notSent",
    interrupted: "chat.notice.interrupted",
  },
  resend: "chat.resend",
  startNew: "chat.startNew",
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

const delta = (text: string): TChatAnswerPart => ({ event: CHAT_EVENT.delta, data: { text } });
const withdrawn: TChatAnswerPart = { event: CHAT_EVENT.withdrawn, data: {} };
const done = (
  conversation: "open" | "closed" | "full" = "open",
  contact = false,
): TChatAnswerPart => ({ event: CHAT_EVENT.done, data: { state: "s", conversation, contact } });

/** The next answer comes part by part: each call gives one and lets it show. */
function openAnswer() {
  const given: TChatAnswerPart[] = [];
  let wake = () => {};
  answerMock.mockImplementationOnce(async function* () {
    while (true) {
      const part = given.shift();
      if (part) yield part;
      // oxlint-disable-next-line no-await-in-loop
      else await new Promise<void>((resolve) => (wake = resolve));
      if (part?.event === CHAT_EVENT.done) return;
    }
  });
  return (part: TChatAnswerPart) =>
    act(async () => {
      given.push(part);
      wake();
    });
}

/** The next answer comes at once, in these parts. */
const answers = (...parts: TChatAnswerPart[]) =>
  answerMock.mockImplementationOnce(async function* () {
    yield* parts;
  });

const renderPanel = () =>
  render(ChatPanel, { props: { content: CONTENT }, wrapper: routerWrapper(intlWrapper()) });

const conversation = () => screen.queryByRole("list", { name: "Conversation" });
const messages = () => within(conversation()!).getAllByRole("listitem");
const input = () => screen.getByRole("textbox", { name: "What do you want to know?" });
const starters = () => screen.queryByRole("group", { name: "Starter questions" });
const starterButtons = () => within(starters()!).getAllByRole("button");
const dots = () => screen.queryByTestId("thinking-dots");
const announced = () => screen.getByRole("status").textContent;
const newConversation = () => screen.queryByRole("button", { name: "New conversation" });

const send = (text: string) =>
  act(async () => {
    fireEvent.input(input(), { target: { value: text } });
    fireEvent.keyDown(input(), { key: "Enter" });
  });
const click = (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });

/** jsdom has no layout and no `scrollIntoView`: what the panel asks the browser for. */
const scrollMock = vi.fn<(options?: ScrollIntoViewOptions | boolean) => void>();

beforeEach(() => {
  scrollMock.mockClear();
  Element.prototype.scrollIntoView = scrollMock;
  fetchHealthMock.mockReturnValue(new Promise(() => {}));
  challengeMock.mockResolvedValue({} as TChallengeResponse);
  vi.mocked(solveChallenge).mockResolvedValue("solved");
  // An answer that never comes, unless the test gives one.
  answerMock.mockImplementation(async function* () {
    await new Promise(() => {});
    yield done();
  });
});
afterEach(() => {
  startNewConversation();
  resetHealth();
  vi.restoreAllMocks();
});

describe("ChatPanel before the first message", () => {
  it("opens without any message", () => {
    renderPanel();
    expect(conversation()).not.toBeInTheDocument();
    expect(newConversation()).not.toBeInTheDocument();
  });

  it("asks for the human check's challenge", () => {
    // Later than any challenge another test left behind still holds.
    vi.useFakeTimers({ now: Date.now() + 60 * 60_000 });
    challengeMock.mockClear();
    renderPanel();
    expect(challengeMock).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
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

  it("sends a clicked Starter question as the Visitor's message, and the questions disappear", async () => {
    renderPanel();
    const [button] = starterButtons();
    const question = button!.textContent;
    await act(async () => {
      fireEvent.click(button!);
    });
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toHaveTextContent(`You: ${question}`);
    expect(starters()).not.toBeInTheDocument();
    expect(input()).toHaveFocus();
  });

  it("gives its place to the offline note while the backend is down", async () => {
    fetchHealthMock.mockRejectedValue(new TypeError("network"));
    renderPanel();
    await act(async () => {});
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("ChatPanel during an answer", () => {
  it("shows the message, three dots, then the answer as it arrives", async () => {
    const give = openAnswer();
    renderPanel();
    await send("Does Alex know Rust?");
    expect(messages()).toHaveLength(1);
    expect(messages()[0]).toHaveTextContent("You: Does Alex know Rust?");
    expect(starters()).not.toBeInTheDocument();
    expect(dots()!.children).toHaveLength(3);
    // The announcer has the words: the dots say nothing to assistive technology.
    expect(dots()).toHaveAttribute("aria-hidden", "true");
    expect(dots()).toHaveTextContent("");
    await give(delta("Yes."));
    expect(messages()[1]).toHaveTextContent("AI agent: Yes.");
    expect(dots()).not.toBeInTheDocument();
    await give(delta(" A bit."));
    expect(messages()[1]).toHaveTextContent("AI agent: Yes. A bit.");
  });

  it("scrolls to a sent message once it shows, and not when an answer comes", async () => {
    let shown = 0;
    scrollMock.mockImplementation(() => (shown = messages().length));
    const give = openAnswer();
    renderPanel();
    expect(scrollMock).not.toHaveBeenCalled();
    await send("Hello");
    expect(scrollMock).toHaveBeenCalledTimes(1);
    expect(shown).toBe(1);
    await give(delta("Hi."));
    await give(done());
    expect(scrollMock).toHaveBeenCalledTimes(1);
  });

  it("moves the focus from the clicked Send button to the input", async () => {
    renderPanel();
    fireEvent.input(input(), { target: { value: "Hello" } });
    screen.getByRole("button", { name: "Send" }).focus();
    await click("Send");
    expect(messages()).toHaveLength(1);
    expect(input()).toHaveFocus();
  });

  it("announces the answer once, when it is finished", async () => {
    const give = openAnswer();
    renderPanel();
    expect(announced()).toBe("");
    await send("Hello");
    expect(announced()).toBe("Thinking…");
    await give(delta("One."));
    expect(announced()).toBe("Thinking…");
    await give(delta(" Two."));
    await give(done());
    expect(announced()).toBe("One. Two.");
  });

  it("keeps what is typed meanwhile, and sends it only after the answer", async () => {
    const give = openAnswer();
    renderPanel();
    await send("One");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await send("Two");
    expect(input()).toHaveValue("Two");
    expect(messages()).toHaveLength(1);
    await give(done());
    await act(async () => {
      fireEvent.keyDown(input(), { key: "Enter" });
    });
    expect(input()).toHaveValue("");
    expect(messages()).toHaveLength(2);
  });

  it("puts the refusal in the place of a withdrawn answer", async () => {
    const give = openAnswer();
    renderPanel();
    await send("Hello");
    await give(delta("Something bad"));
    await give(withdrawn);
    expect(messages()).toHaveLength(2);
    expect(messages()[1]).toHaveTextContent(/^AI agent: I can't answer that one\./);
    await give(done());
    expect(announced()).toMatch(/^I can't answer that one\./);
  });

  it("goes on while the Visitor looks at another Panel", async () => {
    const give = openAnswer();
    const { unmount } = renderPanel();
    await send("Hello");
    unmount();
    await give(delta("Hi."));
    await give(done());
    renderPanel();
    expect(messages()).toHaveLength(2);
    expect(messages()[1]).toHaveTextContent("AI agent: Hi.");
  });
});

describe("ChatPanel after an answer", () => {
  it("links to Contact when the Agent points there", async () => {
    answers(delta("Ask Alex."), done("open", true));
    renderPanel();
    await send("Salary?");
    const link = within(messages()[1]!).getByRole("link", { name: "Go to Contact" });
    expect(link).toHaveAttribute("href", "/contact");
  });

  it("has no link to Contact otherwise", async () => {
    answers(delta("Yes."), done());
    renderPanel();
    await send("Hello");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("clears everything with New conversation", async () => {
    answers(delta("Yes."), done());
    renderPanel();
    await send("Hello");
    await click("New conversation");
    expect(input()).toHaveFocus();
    expect(conversation()).not.toBeInTheDocument();
    expect(starters()).toBeInTheDocument();
    expect(newConversation()).not.toBeInTheDocument();
    expect(announced()).toBe("");
  });

  it.each([
    ["closed", [done("closed")], "This conversation is closed because", 1],
    ["used up", [delta("Bye."), done("full")], "This conversation has reached its limit.", 2],
  ])("says that a Conversation is %s and takes no more messages", async (_case, parts, text, n) => {
    answers(...parts);
    renderPanel();
    await send("Hello");
    expect(messages()).toHaveLength(n);
    expect(screen.getByText(new RegExp(`^${text}`))).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send again" })).not.toBeInTheDocument();
    expect(newConversation()).toHaveFocus();
    await click("New conversation");
    expect(input()).toHaveFocus();
    expect(input()).toHaveValue("");
    expect(screen.queryByText(new RegExp(text))).not.toBeInTheDocument();
  });

  it("leaves the focus where the Visitor moved it when the Conversation ends", async () => {
    answers(delta("See https://example.com/a"), done());
    const give = openAnswer();
    renderPanel();
    await send("One");
    await send("Two");
    const link = screen.getByRole("link");
    link.focus();
    await give(done("closed"));
    expect(newConversation()).toBeInTheDocument();
    expect(link).toHaveFocus();
  });

  it("does not take the focus when the chat opens on a Conversation that is over", async () => {
    answers(done("closed"));
    const { unmount } = renderPanel();
    await send("Hello");
    unmount();
    renderPanel();
    expect(newConversation()).toBeInTheDocument();
    expect(newConversation()).not.toHaveFocus();
  });

  it("lets a screen reader finish the last answer before it says that the Conversation is used up", async () => {
    answers(delta("Bye."), done("full"));
    renderPanel();
    await send("Hello");
    expect(announced()).toMatch(/^Bye\. This conversation has reached its limit\./);
    // An alert would interrupt the answer.
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reads out at once why a Conversation closed without an answer", async () => {
    answers(done("closed"));
    renderPanel();
    await send("Hello");
    expect(screen.getByRole("alert")).toHaveTextContent("This conversation is closed because");
  });

  it("offers to send the message of an expired Conversation again", async () => {
    answers(delta("Yes."), done());
    renderPanel();
    await send("One");
    answers({ event: CHAT_FAILED, reason: "refused" });
    await send("Two");
    expect(screen.getByRole("alert")).toHaveTextContent("This conversation has expired.");
    expect(newConversation()).toBeInTheDocument();
    answers(delta("Hi."), done());
    await click("Send again");
    expect(messages().map((message) => message.textContent)).toEqual(["You: Two", "AI agent: Hi."]);
    expect(input()).toHaveFocus();
  });

  it.each([
    [{ event: CHAT_FAILED, reason: "visitorLimit" }, "Too many messages from your connection."],
    [{ event: CHAT_FAILED, reason: "unavailable" }, "The chat is unavailable right now."],
    [{ event: CHAT_FAILED, reason: "notSent" }, "Your message wasn't sent."],
    [{ event: CHAT_EVENT.error, data: {} }, "The answer was interrupted."],
  ] as [TChatAnswerPart, string][])(
    "tells of %j and sends the message again",
    async (part, text) => {
      answers(part);
      renderPanel();
      await send("Hello");
      expect(screen.getByRole("alert")).toHaveTextContent(text);
      answers(delta("Hi."), done());
      scrollMock.mockClear();
      await click("Send again");
      expect(input()).toHaveFocus();
      expect(scrollMock).toHaveBeenCalledTimes(1);
      expect(messages().map((message) => message.textContent)).toEqual([
        "You: Hello",
        "AI agent: Hi.",
      ]);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    },
  );
});
