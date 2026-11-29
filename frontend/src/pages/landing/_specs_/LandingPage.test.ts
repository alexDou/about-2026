import { render, screen } from "@octanejs/testing-library";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "../../../i18n";
import { routerWrapper } from "../../../hooks/use-route";
import { LandingPage } from "../LandingPage.tsrx";

describe("LandingPage", () => {
  beforeEach(() => {
    // The health check never answers.
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => new Promise(() => {})),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the Landing", () => {
    render(LandingPage, { props: {}, wrapper: routerWrapper(intlWrapper()) });
    expect(screen.getByRole("main")).toContainElement(
      screen.getByRole("button", { name: "Portfolio A.Durnev" }),
    );
  });
});
