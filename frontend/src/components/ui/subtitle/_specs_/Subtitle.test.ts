import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { Subtitle } from "../Subtitle.tsrx";

const stylesheet = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

describe("Subtitle", () => {
  it("is a paragraph with the message's text", () => {
    render(Subtitle, { props: { message: "contact.page.subtitle" }, wrapper: intlWrapper() });
    const subtitle = screen.getByText("Let me know you're interested");
    expect(subtitle.tagName).toBe("P");
    expect(subtitle).toHaveClass("subtitle");
  });

  it("takes its text from the messages", () => {
    render(Subtitle, {
      props: { message: "contact.page.subtitle" },
      wrapper: intlWrapper({ "contact.page.subtitle": "Untertitel" }),
    });
    expect(screen.getByText("Untertitel")).toBeInTheDocument();
  });

  it("is set in the heading font's italic, centred", () => {
    expect(stylesheet).toMatch(/\.subtitle\s*{[^}]*font-family:\s*var\(--font-heading\)/);
    expect(stylesheet).toMatch(/\.subtitle\s*{[^}]*font-style:\s*italic/);
    expect(stylesheet).toMatch(/\.subtitle\s*{[^}]*text-align:\s*center/);
  });
});
