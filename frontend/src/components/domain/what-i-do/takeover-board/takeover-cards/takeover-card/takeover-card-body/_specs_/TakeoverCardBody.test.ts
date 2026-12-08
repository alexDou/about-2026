import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { TakeoverCardBody } from "..";
import type { TTakeoverCardBodyProps } from "../types";

const MESSAGES = {
  "what-i-do.benefits": "Benefits",
  "what-i-do.takeover.businessRequirements.description": "From needs to a design.",
  "what-i-do.takeover.businessRequirements.benefits": "Fewer surprises.",
};

const DESCRIPTION = "what-i-do.takeover.businessRequirements.description" as TMessageId;
const BENEFITS = "what-i-do.takeover.businessRequirements.benefits" as TMessageId;

const renderBody = (props: TTakeoverCardBodyProps) =>
  render(TakeoverCardBody, { props, wrapper: intlWrapper(MESSAGES) });

describe("TakeoverCardBody", () => {
  it("shows the description", () => {
    renderBody({ description: DESCRIPTION });
    expect(screen.getByText("From needs to a design.")).toBeInTheDocument();
  });

  it("shows no Benefits where there are none", () => {
    renderBody({ description: DESCRIPTION });
    expect(screen.queryByText(/Benefits/)).not.toBeInTheDocument();
  });

  it("shows the Benefits after the description where there are some", () => {
    renderBody({ description: DESCRIPTION, benefits: BENEFITS });
    const description = screen.getByText("From needs to a design.");
    const benefits = screen.getByText("Fewer surprises.", { exact: false });
    expect(benefits).toHaveTextContent("Benefits: Fewer surprises.");
    expect(
      description.compareDocumentPosition(benefits) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
