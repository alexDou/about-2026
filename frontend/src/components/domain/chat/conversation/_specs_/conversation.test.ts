import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAT_EVENT, CHAT_FAILED, fetchChatChallenge, streamChatAnswer } from "@/services/api";
import type { TChallengeResponse, TChatAnswerPart } from "@/services/api";
import { solveChallenge } from "@/services/human-check";
import {
  CONVERSATION_NOTICE,
  CONVERSATION_PHASE,
  conversation$,
  conversationOver,
  openChat,
  resendMessage,
  sendMessage,
  startNewConversation,
} from "..";

vi.mock("@/services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/api")>()),
  fetchChatChallenge: vi.fn<typeof fetchChatChallenge>(),
  streamChatAnswer: vi.fn<typeof streamChatAnswer>(),
}));
vi.mock("@/services/human-check", () => ({ solveChallenge: vi.fn<typeof solveChallenge>() }));
const challengeMock = vi.mocked(fetchChatChallenge);
const solveMock = vi.mocked(solveChallenge);
const answerMock = vi.mocked(streamChatAnswer);

const challenge = (signature: string) => ({ parameters: {}, signature }) as TChallengeResponse;
const delta = (text: string): TChatAnswerPart => ({ event: CHAT_EVENT.delta, data: { text } });
const withdrawn: TChatAnswerPart = { event: CHAT_EVENT.withdrawn, data: {} };
const broken: TChatAnswerPart = { event: CHAT_EVENT.error, data: {} };
const failed = (reason: "refused" | "visitorLimit" | "unavailable" | "notSent") =>
  ({ event: CHAT_FAILED, reason }) as const;
const done = (
  conversation: "open" | "closed" | "full" = "open",
  { state = "signed-1", contact = false } = {},
): TChatAnswerPart => ({ event: CHAT_EVENT.done, data: { state, conversation, contact } });

/** The next answer comes in these parts. */
const answers = (...parts: TChatAnswerPart[]) =>
  answerMock.mockImplementationOnce(async function* () {
    yield* parts;
  });

/** The next answer comes part by part, as the test gives them. */
function openAnswer() {
  const waiting: ((part: TChatAnswerPart) => void)[] = [];
  answerMock.mockImplementationOnce(async function* () {
    while (true) {
      // oxlint-disable-next-line no-await-in-loop
      const part = await new Promise<TChatAnswerPart>((resolve) => waiting.push(resolve));
      yield part;
      if (part.event === CHAT_EVENT.done) return;
    }
  });
  return async (part: TChatAnswerPart) => {
    await vi.waitFor(() => expect(waiting).not.toHaveLength(0));
    waiting.shift()!(part);
    await new Promise((resolve) => setTimeout(resolve));
  };
}

const state = () => conversation$.get();
const texts = () => state().messages.map(({ sender, text }) => `${sender}: ${text}`);

beforeEach(() => {
  challengeMock.mockResolvedValue(challenge("first"));
  solveMock.mockImplementation(async ({ signature }) => `solved ${signature}`);
});
afterEach(() => {
  startNewConversation();
  vi.resetAllMocks();
  vi.useRealTimers();
});

describe("conversation", () => {
  it("starts empty", () => {
    expect(state()).toMatchObject({ messages: [], phase: CONVERSATION_PHASE.idle });
    expect(state().notice).toBeUndefined();
  });

  it("shows the message at once, then thinks, then the answer as it arrives", async () => {
    const give = openAnswer();
    const sent = sendMessage("Hello");
    expect(texts()).toEqual(["visitor: Hello"]);
    expect(state().phase).toBe(CONVERSATION_PHASE.thinking);
    await give(delta("One."));
    expect(texts()).toEqual(["visitor: Hello", "agent: One."]);
    expect(state().phase).toBe(CONVERSATION_PHASE.answering);
    await give(delta(" Two."));
    expect(texts()).toEqual(["visitor: Hello", "agent: One. Two."]);
    await give(done("open", { contact: true }));
    await sent;
    expect(state().phase).toBe(CONVERSATION_PHASE.idle);
    expect(state().messages.at(-1)).toMatchObject({ contact: true });
  });

  it("does not take a message while the Agent answers", async () => {
    const give = openAnswer();
    const sent = sendMessage("Hello");
    await sendMessage("Another");
    expect(texts()).toEqual(["visitor: Hello"]);
    await give(done());
    await sent;
  });

  it("solves the human check for the first message only, then sends the last state", async () => {
    answers(delta("Hi."), done("open", { state: "signed-1" }));
    await sendMessage("One");
    answers(delta("Hi."), done("open", { state: "signed-2" }));
    await sendMessage("Two");
    answers(delta("Hi."), done());
    await sendMessage("Three");
    expect(answerMock.mock.calls.map(([request]) => request)).toEqual([
      { message: "One", altcha: "solved first" },
      { message: "Two", state: "signed-1" },
      { message: "Three", state: "signed-2" },
    ]);
    expect(solveMock).toHaveBeenCalledTimes(1);
  });

  it("replaces a withdrawn answer", async () => {
    answers(delta("Something bad"), withdrawn, done());
    await sendMessage("Hello");
    expect(state().messages.at(-1)).toMatchObject({ sender: "agent", text: "", withdrawn: true });
    expect(state().messages).toHaveLength(2);
    expect(state().phase).toBe(CONVERSATION_PHASE.idle);
  });

  it("shows a refusal also when nothing of the answer had shown", async () => {
    answers(withdrawn, done());
    await sendMessage("Hello");
    expect(state().messages.at(-1)).toMatchObject({ sender: "agent", withdrawn: true });
  });

  it("closes without an answer", async () => {
    answers(done("closed"));
    await sendMessage("Hello");
    expect(texts()).toEqual(["visitor: Hello"]);
    expect(state().notice).toBe(CONVERSATION_NOTICE.closed);
    expect(conversationOver(state())).toBe(true);
    await sendMessage("Again");
    expect(texts()).toEqual(["visitor: Hello"]);
  });

  it("is used up after the last answer", async () => {
    answers(delta("Bye."), done("full"));
    await sendMessage("Hello");
    expect(texts()).toEqual(["visitor: Hello", "agent: Bye."]);
    expect(state().notice).toBe(CONVERSATION_NOTICE.full);
    expect(conversationOver(state())).toBe(true);
  });

  it.each([
    ["the Visitor's limit", failed("visitorLimit"), CONVERSATION_NOTICE.visitorLimit],
    ["an unavailable chat", failed("unavailable"), CONVERSATION_NOTICE.unavailable],
    ["a message that was not sent", failed("notSent"), CONVERSATION_NOTICE.notSent],
    ["a refused human check", failed("refused"), CONVERSATION_NOTICE.notSent],
    ["a broken answer", broken, CONVERSATION_NOTICE.interrupted],
  ])("tells of %s and can send the message again", async (_case, part, notice) => {
    answers(part);
    await sendMessage("Hello");
    expect(state()).toMatchObject({ notice, phase: CONVERSATION_PHASE.idle });
    expect(conversationOver(state())).toBe(false);
    answers(delta("Hi."), done());
    await resendMessage();
    expect(texts()).toEqual(["visitor: Hello", "agent: Hi."]);
    expect(state().notice).toBeUndefined();
    expect(answerMock.mock.calls.map(([request]) => request.message)).toEqual(["Hello", "Hello"]);
  });

  it("keeps a broken answer until the message is sent again", async () => {
    answers(delta("Half"), broken);
    await sendMessage("Hello");
    expect(texts()).toEqual(["visitor: Hello", "agent: Half"]);
    answers(delta("Whole."), done());
    await resendMessage();
    expect(texts()).toEqual(["visitor: Hello", "agent: Whole."]);
  });

  it("is over when the backend refuses its state; the message goes out again in a new one", async () => {
    answers(delta("Hi."), done());
    await sendMessage("One");
    answers(failed("refused"));
    await sendMessage("Two");
    expect(state().notice).toBe(CONVERSATION_NOTICE.expired);
    expect(conversationOver(state())).toBe(true);
    answers(delta("Hi."), done());
    await resendMessage();
    expect(texts()).toEqual(["visitor: Two", "agent: Hi."]);
    expect(answerMock.mock.lastCall?.[0]).toEqual({ message: "Two", altcha: "solved first" });
    expect(conversationOver(state())).toBe(false);
  });

  it("starts anew, and forgets an answer still on its way", async () => {
    const give = openAnswer();
    const sent = sendMessage("Hello");
    await give(delta("One."));
    startNewConversation();
    expect(state().messages).toEqual([]);
    expect(answerMock.mock.calls[0]?.[1]?.aborted).toBe(true);
    await give(done());
    await sent;
    expect(state()).toMatchObject({ messages: [], phase: CONVERSATION_PHASE.idle });
    answers(delta("Hi."), done());
    await sendMessage("Anew");
    expect(answerMock.mock.lastCall?.[0]).toEqual({ message: "Anew", altcha: "solved first" });
  });
});

describe("the challenge", () => {
  it("is fetched when the chat opens, and used for the first message", async () => {
    openChat();
    expect(challengeMock).toHaveBeenCalledTimes(1);
    expect(solveMock).not.toHaveBeenCalled();
    answers(done());
    await sendMessage("Hello");
    expect(challengeMock).toHaveBeenCalledTimes(1);
  });

  it("is fetched anew when the Visitor read for longer than it lives", async () => {
    vi.useFakeTimers();
    openChat();
    vi.advanceTimersByTime(5 * 60_000);
    challengeMock.mockResolvedValue(challenge("second"));
    answers(done());
    await sendMessage("Hello");
    expect(answerMock.mock.calls[0]?.[0].altcha).toBe("solved second");
  });

  it("is fetched once for a chat that opens again soon, and anew for one that opens late", async () => {
    vi.useFakeTimers();
    openChat();
    openChat();
    expect(challengeMock).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(5 * 60_000);
    openChat();
    expect(challengeMock).toHaveBeenCalledTimes(2);
    answers(done());
    await sendMessage("Hello");
    expect(challengeMock).toHaveBeenCalledTimes(2);
  });

  it("is used once: a new try gets a new one", async () => {
    answers(failed("refused"));
    await sendMessage("Hello");
    challengeMock.mockResolvedValue(challenge("second"));
    answers(done());
    await resendMessage();
    expect(answerMock.mock.lastCall?.[0].altcha).toBe("solved second");
  });

  it("is not needed once the Conversation runs", async () => {
    answers(done());
    await sendMessage("Hello");
    openChat();
    expect(challengeMock).toHaveBeenCalledTimes(1);
  });

  it("that did not come when the chat opened is asked for again", async () => {
    challengeMock.mockRejectedValueOnce(new TypeError("network"));
    openChat();
    await new Promise((resolve) => setTimeout(resolve));
    answers(done());
    await sendMessage("Hello");
    expect(answerMock).toHaveBeenCalledTimes(1);
    expect(challengeMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["cannot be fetched", () => challengeMock.mockRejectedValue(new TypeError("network"))],
    ["cannot be solved", () => solveMock.mockRejectedValue(new Error("no solution"))],
  ])("that %s leaves the message unsent", async (_case, fail) => {
    fail();
    await sendMessage("Hello");
    expect(answerMock).not.toHaveBeenCalled();
    expect(state().notice).toBe(CONVERSATION_NOTICE.notSent);
  });
});
