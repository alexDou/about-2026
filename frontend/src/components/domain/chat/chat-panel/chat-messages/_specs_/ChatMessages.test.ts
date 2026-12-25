import { render, screen, within } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { routerWrapper } from "@/hooks/use-route";
import { intlWrapper } from "@/i18n";
import { ChatMessages } from "..";
import { CHAT_SENDER } from "../../../conversation";
import type { TAgentMessage, TChatMessage } from "../../../conversation";

const agent = (text: string, more: Partial<TAgentMessage> = {}): TAgentMessage => ({
  id: "a",
  sender: CHAT_SENDER.agent,
  text,
  withdrawn: false,
  contact: false,
  ...more,
});

const renderMessages = (...messages: TChatMessage[]) => {
  render(ChatMessages, {
    props: {
      label: "chat.conversation.label",
      senders: { agent: "chat.sender.agent", visitor: "chat.sender.visitor" },
      refusal: "chat.refusal",
      contactLink: "chat.contactLink",
      messages,
    },
    wrapper: routerWrapper(intlWrapper()),
  });
  return within(screen.getByRole("list", { name: "Conversation" })).getAllByRole("listitem");
};

describe("ChatMessages", () => {
  it("lists the messages in order, each with its sender's name and side", () => {
    const [first, second, ...rest] = renderMessages(agent("Hi"), {
      id: "b",
      sender: CHAT_SENDER.visitor,
      text: "One\nTwo",
    });
    expect(rest).toEqual([]);
    expect(first).toHaveTextContent("AI agent: Hi");
    expect(first).toHaveClass("chat-messages__message--agent");
    expect(second).toHaveClass("chat-messages__message--visitor");
    expect(second!.textContent).toBe("You: One\nTwo");
  });

  it("shows an answer as plain text, never as HTML", () => {
    const text = '<b>Bold</b> <img src="x" onerror="alert(1)"> [a](javascript:alert(1))';
    const [message] = renderMessages(agent(text));
    expect(message!.textContent).toBe(`AI agent: ${text}`);
    expect(message!.querySelector("b, img, a")).toBeNull();
  });

  it("makes https:// addresses of an answer links, without the text around them", () => {
    const [message] = renderMessages(
      agent("See https://github.com/alexDou/fast-crew. Or (https://example.com/a_(b)), thanks."),
    );
    const links = within(message!).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://github.com/alexDou/fast-crew",
      "https://example.com/a_(b)",
    ]);
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(message!.textContent).toBe(
      "AI agent: See https://github.com/alexDou/fast-crew. Or (https://example.com/a_(b)), thanks.",
    );
  });

  it.each(["http://example.com", "data:text/html,hi", "https://", "www.example.com"])(
    "leaves %s as text",
    (address) => {
      const [message] = renderMessages(agent(`See ${address} now`));
      expect(within(message!).queryByRole("link")).not.toBeInTheDocument();
    },
  );

  it("shows the refusal for a withdrawn answer, and the link to Contact after an answer", () => {
    const [message] = renderMessages(agent("", { withdrawn: true, contact: true }));
    expect(message).toHaveTextContent("I can't answer that one.");
    expect(within(message!).getByRole("link", { name: "Go to Contact" })).toBeInTheDocument();
  });
});
