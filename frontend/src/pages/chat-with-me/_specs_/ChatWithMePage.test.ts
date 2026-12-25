import { render, screen } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetHealth } from "../../../components/domain/api-status";
import { intlWrapper } from "../../../i18n";
import { fetchHealth } from "../../../services/api";
import { ChatWithMePage } from "../ChatWithMePage.tsrx";

vi.mock("../../../services/api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../services/api")>()),
  fetchHealth: vi.fn<typeof fetchHealth>(),
}));
const fetchHealthMock = vi.mocked(fetchHealth);

const NOTE = /backend is not reachable/i;

beforeEach(() => {
  fetchHealthMock.mockReturnValue(new Promise(() => {}));
});
afterEach(resetHealth);

describe("ChatWithMePage", () => {
  it("shows its heading, titled by the Panel's message, the greeting as its subtitle, then the chat", () => {
    render(ChatWithMePage, { props: {}, wrapper: intlWrapper() });
    const heading = screen.getByRole("heading", { level: 1, name: "Chat with me" });
    expect(heading.closest("header")).toHaveClass("expanded-panel-header");
    const greeting = screen.getByText(/^Hi, I'm Alex's AI agent\..*kept for 30 days/);
    expect(greeting.closest("header")).toBe(heading.closest("header"));
    const input = screen.getByRole("textbox", { name: "What do you want to know?" });
    expect(greeting.compareDocumentPosition(input)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("takes the heading from the messages", () => {
    render(ChatWithMePage, {
      props: {},
      wrapper: intlWrapper({ "explore.panel.chatWithMe.title": "Titel" }),
    });
    expect(screen.getByRole("heading", { name: "Titel" })).toBeInTheDocument();
  });

  it("shows the offline note in the chat's place while the backend is down, below the heading", async () => {
    fetchHealthMock.mockRejectedValue(new TypeError("network"));
    render(ChatWithMePage, { props: {}, wrapper: intlWrapper() });
    const note = await screen.findByRole("status");
    expect(note).toHaveTextContent(NOTE);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.compareDocumentPosition(note)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
