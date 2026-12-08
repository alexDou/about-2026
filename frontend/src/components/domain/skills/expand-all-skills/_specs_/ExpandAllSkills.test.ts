import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { expandedOf, overviews$, reset, toggleGroup } from "../../overviews";
import type { TOverviewGroup } from "../../overviews";
import { ExpandAllSkills } from "../ExpandAllSkills.tsrx";

const GROUPS: readonly TOverviewGroup[] = [
  { id: "testing", skills: [{ id: "cucumber" }], subgroups: [] },
];

const renderToggle = (overrides: Parameters<typeof intlWrapper>[0] = {}) =>
  render(ExpandAllSkills, { props: { groups: GROUPS }, wrapper: intlWrapper(overrides) });

/** Click the switch and let its walk end, as its handle reports it. */
const walk = (container: HTMLElement, name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  fireEvent.animationEnd(container.querySelector("svg")!);
};

afterEach(reset);

describe("ExpandAllSkills", () => {
  it('is a switch named "Expand all" while something is closed', () => {
    renderToggle();
    expect(screen.getByRole("button", { name: "Expand all" })).toBeInTheDocument();
  });

  it("takes its names from the messages", () => {
    const { container } = renderToggle({
      "skills.expandAll": "Alles öffnen",
      "skills.collapseAll": "Alles schließen",
    });
    walk(container, "Alles öffnen");
    expect(screen.getByRole("button", { name: "Alles schließen" })).toBeInTheDocument();
  });

  it("opens everything once its walk has ended, and closes it all when turned off", () => {
    const { container } = renderToggle();
    fireEvent.click(screen.getByRole("button", { name: "Expand all" }));
    expect(expandedOf(overviews$.get(), GROUPS)).toBe(false);
    fireEvent.animationEnd(container.querySelector("svg")!);
    expect(expandedOf(overviews$.get(), GROUPS)).toBe(true);
    walk(container, "Collapse all");
    expect(expandedOf(overviews$.get(), GROUPS)).toBe(false);
  });

  it("follows what was opened by hand", async () => {
    renderToggle();
    // Opening the group by hand opens every overview in it.
    await act(async () => toggleGroup(GROUPS[0]!));
    expect(await screen.findByRole("button", { name: "Collapse all" })).toBeInTheDocument();
  });
});
