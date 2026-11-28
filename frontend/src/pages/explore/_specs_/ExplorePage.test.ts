import { act, render, screen, within } from "@octanejs/testing-library";
import { createElement } from "octane";
import { afterEach, describe, expect, it } from "vitest";
import { intlWrapper } from "../../../i18n";
import { PANEL_IDS, RouterProvider, testRouter } from "../../../hooks/use-route";
import { WHAT_I_DO_CONTENT } from "../../what-i-do";
import { ExplorePage } from "../ExplorePage.tsrx";

const page = () => createElement("p", null, "The page");
const pages = Object.fromEntries(PANEL_IDS.map((panel) => [panel, page]));

async function renderAt(path: string) {
  window.history.replaceState(null, "", path);
  const router = testRouter({ explore: ExplorePage, pages });
  render(RouterProvider, { props: { router }, wrapper: intlWrapper() });
  await act(() => router.load());
}

describe("ExplorePage", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("shows Explore with its five Panels at /explore", async () => {
    await renderAt("/explore");
    expect(within(screen.getByRole("main")).getAllByRole("link")).toHaveLength(5);
  });

  it("counts the Takeovers of the What I do content in its Sublabel", async () => {
    await renderAt("/explore");
    const count = WHAT_I_DO_CONTENT.takeovers.length;
    const label = new RegExp(`^${count} Takeovers?$`);
    expect(await within(screen.getByRole("main")).findByText(label)).toBeInTheDocument();
  });

  it("shows the Expanded panel's page at a Panel's URL", async () => {
    await renderAt("/about");
    expect(within(screen.getByRole("main")).getByText("The page")).toBeInTheDocument();
  });
});
