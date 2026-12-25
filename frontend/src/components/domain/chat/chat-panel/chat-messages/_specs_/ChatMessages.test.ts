import { render, screen, within } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { ChatMessages } from "..";
import { CHAT_SENDER } from "../../config";

describe("ChatMessages", () => {
  it("lists the messages in order, each with its sender's name and side", () => {
    render(ChatMessages, {
      props: {
        label: "chat.conversation.label",
        senders: { agent: "chat.sender.agent", visitor: "chat.sender.visitor" },
        messages: [
          { id: "a", sender: CHAT_SENDER.agent, text: "Hi" },
          { id: "b", sender: CHAT_SENDER.visitor, text: "One\nTwo" },
        ],
      },
      wrapper: intlWrapper(),
    });
    const list = screen.getByRole("list", { name: "Conversation" });
    const [agent, visitor, ...rest] = within(list).getAllByRole("listitem");
    expect(rest).toEqual([]);
    expect(agent).toHaveTextContent("AI agent: Hi");
    expect(agent).toHaveClass("chat-messages__message--agent");
    expect(visitor).toHaveClass("chat-messages__message--visitor");
    expect(visitor!.textContent).toBe("You: One\nTwo");
  });
});
