import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, within } from "@octanejs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { intlWrapper } from "@/i18n";
import { reset } from "../../overviews";
import { SkillGroups } from "../SkillGroups.tsrx";
import styles from "../styles.module.css";
import { GROUPS } from "./fixtures";

const renderGroups = () =>
  render(SkillGroups, { props: { groups: GROUPS }, wrapper: intlWrapper() });

const stylesheet = readFileSync(resolve(import.meta.dirname, "../styles.module.css"), "utf8");

afterEach(reset);

describe("SkillGroups", () => {
  it("is one accordion with a band per group, in the given order", () => {
    const { container } = renderGroups();
    const accordion = container.querySelector(`.${styles["skill-groups"]}`)!;
    expect(accordion.children).toHaveLength(GROUPS.length);
    expect(accordion.querySelectorAll("article")).toHaveLength(0);
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Frontend",
      "Testing & quality",
    ]);
  });

  it("starts with every band closed", () => {
    renderGroups();
    for (const band of screen.getAllByRole("heading", { level: 2 })) {
      expect(within(band).getByRole("button")).toHaveAttribute("aria-expanded", "false");
    }
  });

  it("stacks the bands in a grid and ends them with a strip, with none above them", () => {
    expect(stylesheet).toMatch(/\.skill-groups\s*{[^}]*display:\s*grid/);
    expect(stylesheet).toMatch(/\.skill-groups::after\s*{[^}]*content:\s*""[^}]*height:/);
    expect(stylesheet).not.toMatch(/\.skill-groups::before/);
  });

  it("has square corners", () => {
    expect(stylesheet).not.toMatch(/border-radius/);
  });

  it("starts closed again on a new visit", () => {
    const first = renderGroups();
    fireEvent.click(screen.getByRole("button", { name: "Frontend" }));
    fireEvent.click(screen.getByRole("button", { name: "Overview of React" }));
    first.unmount();
    renderGroups();
    expect(screen.getByRole("button", { name: "Frontend" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("button", { name: "Overview of React" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
