import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { TakeoverCard } from "..";
import type { TTakeoverCardProps } from "../types";

const PLAIN: TTakeoverCardProps = {
  group: "backend",
  groupName: "what-i-do.group.backend.name" as TMessageId,
  title: "what-i-do.takeover.restfulApis.title" as TMessageId,
  description: "what-i-do.takeover.restfulApis.description" as TMessageId,
};

const WITH_BENEFITS: TTakeoverCardProps = {
  group: "systemDesign",
  groupName: "what-i-do.group.systemDesign.name" as TMessageId,
  title: "what-i-do.takeover.businessRequirements.title" as TMessageId,
  description: "what-i-do.takeover.businessRequirements.description" as TMessageId,
  benefits: "what-i-do.takeover.businessRequirements.benefits" as TMessageId,
};

const MESSAGES = {
  "what-i-do.group.backend.name": "Backend",
  "what-i-do.group.systemDesign.name": "System design",
  "what-i-do.takeover.restfulApis.title": "RESTful APIs",
  "what-i-do.takeover.restfulApis.description": "APIs that last.",
  "what-i-do.takeover.businessRequirements.title": "Business requirements",
  "what-i-do.takeover.businessRequirements.description": "From needs to a design.",
  "what-i-do.takeover.businessRequirements.benefits": "Fewer surprises.",
  "what-i-do.benefits": "Benefits",
  "what-i-do.pin": "Pin",
  "what-i-do.unpin": "Unpin",
  "what-i-do.seeDetails": "See details",
};

const renderCard = (props: TTakeoverCardProps) =>
  render(TakeoverCard, { props, wrapper: intlWrapper(MESSAGES) });

const card = () => screen.getByRole("listitem");

const front = () => card().firstElementChild as HTMLElement;
const back = () => card().lastElementChild as HTMLElement;
const pinButton = () => screen.getByRole("button", { name: "Pin", hidden: true });
const unpinButton = () => screen.getByRole("button", { name: "Unpin", hidden: true });

/** A click as the browser sends it: a PointerEvent with its type (Chromium, Firefox). */
const click = (element: Element, pointerType: string) =>
  fireEvent(
    element,
    new PointerEvent("click", { bubbles: true, cancelable: true, pointerType, detail: 1 }),
  );

/** A click as Safari sends it: a MouseEvent with no pointer type. */
const plainClick = (element: Element, detail = 1) =>
  fireEvent(element, new MouseEvent("click", { bubbles: true, cancelable: true, detail }));

describe("TakeoverCard", () => {
  it("is a list item: the front with the group's name, then the title as a heading", () => {
    renderCard(PLAIN);
    const name = screen.getByText("Backend");
    const title = screen.getByRole("heading", { level: 2, name: "RESTful APIs" });
    expect(card()).toContainElement(name);
    expect(name.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("has the description on its back, after the front", () => {
    renderCard(PLAIN);
    const title = screen.getByRole("heading", { level: 2 });
    const description = screen.getByText("APIs that last.");
    expect(
      title.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows no Benefits where the Takeover has none", () => {
    renderCard(PLAIN);
    expect(screen.queryByText(/Benefits/)).not.toBeInTheDocument();
  });

  it("shows the Benefits under the description where there are some", () => {
    renderCard(WITH_BENEFITS);
    const description = screen.getByText("From needs to a design.");
    const benefits = screen.getByText("Fewer surprises.", { exact: false });
    expect(benefits).toHaveTextContent("Benefits: Fewer surprises.");
    expect(
      description.compareDocumentPosition(benefits) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("wears its group's colours", () => {
    renderCard(WITH_BENEFITS);
    expect(card()).toHaveClass("takeover-card", "takeover-card--system-design");
  });

  it("shows its front at first", () => {
    renderCard(PLAIN);
    expect(card()).not.toHaveClass("takeover-card--open");
  });

  it("turns to its back while a mouse hovers it, and back to its front when it leaves", () => {
    renderCard(PLAIN);
    fireEvent.pointerEnter(card(), { pointerType: "mouse" });
    expect(card()).toHaveClass("takeover-card--open");
    fireEvent.pointerLeave(card(), { pointerType: "mouse" });
    expect(card()).not.toHaveClass("takeover-card--open");
  });

  it("does not turn for a pointer that cannot hover (a touch or a pen)", () => {
    renderCard(PLAIN);
    fireEvent.pointerEnter(card(), { pointerType: "touch" });
    expect(card()).not.toHaveClass("takeover-card--open");
    fireEvent.pointerEnter(card(), { pointerType: "pen" });
    expect(card()).not.toHaveClass("takeover-card--open");
  });

  describe("held open", () => {
    /** The front of a card held by a tap. */
    const hold = () => {
      renderCard(PLAIN);
      click(front(), "touch");
    };

    it("has its front as a button reached with Tab, and its back out of reach, at first", () => {
      renderCard(PLAIN);
      expect(front()).toHaveAttribute("role", "button");
      expect(front()).toHaveAttribute("tabindex", "0");
      expect(front()).not.toHaveAttribute("inert");
      expect(back()).toHaveAttribute("inert");
    });

    it("has the pin on its back, named from the messages, and no unpin", () => {
      renderCard(PLAIN);
      expect(pinButton()).toBeInTheDocument();
      expect(back()).toContainElement(pinButton());
      expect(screen.queryByRole("button", { name: "Unpin", hidden: true })).toBeNull();
    });

    it("shows 'See details' on its front", () => {
      renderCard(PLAIN);
      expect(front()).toHaveTextContent("See details");
    });

    it("is held by a click on the pin: it stays open when the mouse leaves, and the pin turns into the unpin", () => {
      renderCard(PLAIN);
      fireEvent.pointerEnter(card(), { pointerType: "mouse" });
      click(pinButton(), "mouse");
      fireEvent.pointerLeave(card(), { pointerType: "mouse" });
      expect(card()).toHaveClass("takeover-card--open");
      expect(unpinButton()).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Pin", hidden: true })).toBeNull();
    });

    it("loses the front's button role and tab stop while held, and hides the front", () => {
      renderCard(PLAIN);
      click(pinButton(), "mouse");
      expect(front()).not.toHaveAttribute("role");
      expect(front()).not.toHaveAttribute("tabindex");
      expect(front()).toHaveAttribute("inert");
      expect(back()).not.toHaveAttribute("inert");
    });

    it("lets its back show to a hovering mouse: the back is out of reach only while the front shows", () => {
      renderCard(PLAIN);
      fireEvent.pointerEnter(card(), { pointerType: "mouse" });
      expect(back()).not.toHaveAttribute("inert");
      fireEvent.pointerLeave(card(), { pointerType: "mouse" });
      expect(back()).toHaveAttribute("inert");
    });

    it("is flipped back by the unpin: the front shows again, its role back", () => {
      renderCard(PLAIN);
      click(pinButton(), "mouse");
      click(unpinButton(), "mouse");
      expect(card()).not.toHaveClass("takeover-card--open");
      expect(front()).toHaveAttribute("role", "button");
      expect(front()).not.toHaveAttribute("inert");
    });

    it("lets go of the hold only: a mouse still over the card keeps it open until it leaves", () => {
      renderCard(PLAIN);
      fireEvent.pointerEnter(card(), { pointerType: "mouse" });
      click(pinButton(), "mouse");
      click(unpinButton(), "mouse");
      expect(pinButton()).toBeInTheDocument();
      expect(card()).toHaveClass("takeover-card--open");
      fireEvent.pointerLeave(card(), { pointerType: "mouse" });
      expect(card()).not.toHaveClass("takeover-card--open");
    });

    it("does nothing for a mouse click on its front", () => {
      renderCard(PLAIN);
      fireEvent.pointerEnter(card(), { pointerType: "mouse" });
      click(front(), "mouse");
      fireEvent.pointerLeave(card(), { pointerType: "mouse" });
      expect(card()).not.toHaveClass("takeover-card--open");
    });

    it("does nothing for a mouse click on its back, held or not", () => {
      renderCard(PLAIN);
      click(pinButton(), "mouse");
      click(screen.getByText("APIs that last."), "mouse");
      expect(card()).toHaveClass("takeover-card--open");
      expect(unpinButton()).toBeInTheDocument();
    });

    it.each(["touch", "pen"])("is held by a %s tap on its front", (pointerType) => {
      renderCard(PLAIN);
      click(front(), pointerType);
      expect(card()).toHaveClass("takeover-card--open");
      expect(unpinButton()).toBeInTheDocument();
    });

    it("tells a mouse from a tap by the last pointerdown where the click has no pointer type (Safari)", () => {
      renderCard(PLAIN);
      fireEvent.pointerDown(front(), { pointerType: "mouse" });
      plainClick(front());
      expect(card()).not.toHaveClass("takeover-card--open");
      fireEvent.pointerDown(front(), { pointerType: "touch" });
      plainClick(front());
      expect(card()).toHaveClass("takeover-card--open");
    });

    it("counts a click with no pointer type and no pointerdown (a screen reader's) as a tap", () => {
      renderCard(PLAIN);
      plainClick(front(), 0);
      expect(card()).toHaveClass("takeover-card--open");
    });

    it("does nothing for taps on its back: its text can be selected and scrolled", () => {
      hold();
      click(screen.getByText("APIs that last."), "touch");
      expect(card()).toHaveClass("takeover-card--open");
      expect(unpinButton()).toBeInTheDocument();
    });

    it("is flipped back by a tap on the unpin, and by it alone", () => {
      hold();
      click(unpinButton(), "touch");
      expect(card()).not.toHaveClass("takeover-card--open");
    });

    it("is held by Enter on its front, and the focus moves to the unpin", () => {
      renderCard(PLAIN);
      front().focus();
      fireEvent.keyDown(front(), { key: "Enter" });
      expect(card()).toHaveClass("takeover-card--open");
      expect(unpinButton()).toHaveFocus();
    });

    it("ignores other keys on its front", () => {
      renderCard(PLAIN);
      fireEvent.keyDown(front(), { key: "a" });
      fireEvent.keyDown(front(), { key: " " });
      expect(card()).not.toHaveClass("takeover-card--open");
    });

    it("is flipped back by Escape while it has focus, the focus returns to the front, and the key stops there", () => {
      renderCard(PLAIN);
      front().focus();
      fireEvent.keyDown(front(), { key: "Enter" });
      const onDocument = vi.fn<(event: KeyboardEvent) => void>();
      document.addEventListener("keydown", onDocument);
      fireEvent.keyDown(unpinButton(), { key: "Escape" });
      document.removeEventListener("keydown", onDocument);
      expect(card()).not.toHaveClass("takeover-card--open");
      expect(front()).toHaveFocus();
      expect(onDocument).not.toHaveBeenCalled();
    });

    it("lets Escape reach the document where it is not held, so the Expanded panel closes", () => {
      renderCard(PLAIN);
      const onDocument = vi.fn<(event: KeyboardEvent) => void>();
      document.addEventListener("keydown", onDocument);
      fireEvent.keyDown(front(), { key: "Escape" });
      document.removeEventListener("keydown", onDocument);
      expect(onDocument).toHaveBeenCalledOnce();
    });

    it("returns the focus to the front when the unpin flips it back", () => {
      renderCard(PLAIN);
      front().focus();
      fireEvent.keyDown(front(), { key: "Enter" });
      click(unpinButton(), "");
      expect(card()).not.toHaveClass("takeover-card--open");
      expect(front()).toHaveFocus();
    });

    it("keeps the unpin from being clicked by an Enter still held down from the front", () => {
      renderCard(PLAIN);
      front().focus();
      fireEvent.keyDown(front(), { key: "Enter" });
      // The browser clicks a button on Enter's keydown unless the keydown is cancelled.
      const repeated = fireEvent.keyDown(unpinButton(), { key: "Enter", repeat: true });
      expect(repeated).toBe(false);
      expect(fireEvent.keyDown(unpinButton(), { key: "Enter" })).toBe(true);
    });

    it("does not take the focus back on later renders, such as a hover after the unpin", () => {
      renderCard(PLAIN);
      front().focus();
      fireEvent.keyDown(front(), { key: "Enter" });
      click(unpinButton(), "");
      const elsewhere = document.createElement("button");
      document.body.append(elsewhere);
      elsewhere.focus();
      fireEvent.pointerEnter(card(), { pointerType: "mouse" });
      fireEvent.pointerLeave(card(), { pointerType: "mouse" });
      expect(elsewhere).toHaveFocus();
      elsewhere.remove();
    });

    it("does not move the focus when a tap holds it", () => {
      hold();
      expect(unpinButton()).not.toHaveFocus();
    });
  });
});
