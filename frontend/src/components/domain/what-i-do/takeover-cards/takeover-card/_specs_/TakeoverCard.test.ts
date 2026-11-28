import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import type { MessageId } from "@/i18n";
import { TakeoverCard } from "..";
import type { TakeoverCardProps } from "../types";

const PLAIN: TakeoverCardProps = {
  group: "backend",
  groupName: "what-i-do.group.backend.name" as MessageId,
  title: "what-i-do.takeover.restfulApis.title" as MessageId,
  description: "what-i-do.takeover.restfulApis.description" as MessageId,
};

const WITH_BENEFITS: TakeoverCardProps = {
  group: "systemDesign",
  groupName: "what-i-do.group.systemDesign.name" as MessageId,
  title: "what-i-do.takeover.businessRequirements.title" as MessageId,
  description: "what-i-do.takeover.businessRequirements.description" as MessageId,
  benefits: "what-i-do.takeover.businessRequirements.benefits" as MessageId,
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
};

const renderCard = (props: TakeoverCardProps) =>
  render(TakeoverCard, { props, wrapper: intlWrapper(MESSAGES) });

const card = () => screen.getByRole("listitem");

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
});
