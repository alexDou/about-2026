import { fireEvent, render, screen, waitFor } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { routerWrapper } from "@/hooks/use-route";
import { Landing } from "../Landing.tsrx";

const renderLanding = (overrides: Parameters<typeof intlWrapper>[0] = {}) =>
  render(Landing, { props: {}, wrapper: routerWrapper(intlWrapper(overrides)) });

describe("Landing", () => {
  beforeEach(() => {
    // The static title index.html carries until JS runs.
    document.head.innerHTML = "<title>Static title</title>";
    // The health check never answers, so the badge stays on "checking".
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => new Promise(() => {})),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.head.innerHTML = "";
    window.history.replaceState(null, "", "/");
  });

  it("names the logo, the status badge and the document in English", () => {
    renderLanding();
    expect(screen.getByRole("button", { name: "Portfolio A.Durnev" })).toBeInTheDocument();
    expect(screen.getByText("API: checking")).toBeInTheDocument();
    expect(document.title).toBe("A.Durnev portfolio");
  });

  it("takes all its text from the messages", () => {
    renderLanding({
      "site.title": "Site title",
      "landing.logo.label": "Logo label",
      "landing.status.checking": "Badge text",
    });
    expect(screen.getByRole("button", { name: "Logo label" })).toBeInTheDocument();
    expect(screen.getByText("Badge text")).toBeInTheDocument();
    expect(document.title).toBe("Site title");
  });

  it("opens Explore as a new history entry when the logo is clicked", async () => {
    const entries = window.history.length;
    renderLanding();
    fireEvent.click(screen.getByRole("button", { name: "Portfolio A.Durnev" }));
    await waitFor(() => expect(window.location.pathname).toBe("/explore"));
    expect(window.history.length).toBe(entries + 1);
  });

  it("gives the static title back when it goes away", () => {
    const { unmount } = renderLanding();
    unmount();
    expect(document.title).toBe("Static title");
  });
});
