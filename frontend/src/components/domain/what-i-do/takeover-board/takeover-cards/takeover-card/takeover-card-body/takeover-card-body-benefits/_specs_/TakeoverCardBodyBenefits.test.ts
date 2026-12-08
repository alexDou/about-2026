import { render } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import type { TMessageId } from "@/i18n";
import { TakeoverCardBodyBenefits } from "..";

const MESSAGES = {
  "what-i-do.benefits": "Benefits",
  "what-i-do.takeover.businessRequirements.benefits": "Fewer surprises.",
};

const renderBenefits = (benefits?: TMessageId) =>
  render(TakeoverCardBodyBenefits, { props: { benefits }, wrapper: intlWrapper(MESSAGES) });

describe("TakeoverCardBodyBenefits", () => {
  it("shows nothing where the Takeover has no Benefits", () => {
    const { container } = renderBenefits();
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the Benefits label, in bold, before the text", () => {
    const { container } = renderBenefits(
      "what-i-do.takeover.businessRequirements.benefits" as TMessageId,
    );
    expect(container.querySelector("strong")).toHaveTextContent("Benefits:");
    expect(container.querySelector("p")).toHaveTextContent("Benefits: Fewer surprises.");
  });
});
