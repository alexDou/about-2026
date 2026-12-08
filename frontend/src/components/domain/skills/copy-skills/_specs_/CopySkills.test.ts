import { act, fireEvent, render, screen } from "@octanejs/testing-library";
import type { TSkillGroupData } from "../../skill-groups";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { intlWrapper } from "../../../../../i18n";
import type { TMessageId } from "../../../../../i18n";
import { CopySkills } from "..";

const writeText = vi.fn<(text: string) => Promise<void>>();

const GROUPS: TSkillGroupData[] = [
  {
    id: "programming",
    name: "skills.group.programming.name",
    skills: [
      {
        id: "typescript",
        name: "skills.skill.typescript.name",
        overview: "skills.skill.typescript.overview" as TMessageId,
        certificates: [
          {
            id: "testdomeTypescript",
            title: "skills.certificate.testdomeTypescript.title",
            issuer: "skills.issuer.testdome",
            date: { year: 2020, month: 7 },
            ranking: "skills.certificate.testdomeTypescript.ranking",
            image: { avif: "a.avif", webp: "a.webp" },
          },
        ],
      },
    ],
    subgroups: [],
  },
];

const renderCopy = (overrides: Parameters<typeof intlWrapper>[0] = {}) =>
  render(CopySkills, { props: { groups: GROUPS }, wrapper: intlWrapper(overrides) });

const click = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Copy skills" }));
  });
};

beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

describe("CopySkills", () => {
  it("is a button named by the 'skills.copySkills' message", () => {
    renderCopy({ "skills.copySkills": "Fähigkeiten kopieren" });
    expect(screen.getByRole("button", { name: "Fähigkeiten kopieren" })).toBeInTheDocument();
  });

  it("shows no 'Copied' before a copy, and has a status region ready to announce it", () => {
    renderCopy();
    expect(screen.queryByText("Copied")).toBeNull();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("copies every Skill as structured text, in the Visitor's language", async () => {
    renderCopy({ "skills.copyCertified": "Zertifiziert" });
    await click();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0]![0].split("\n")).toEqual([
      "Programming languages",
      "  TypeScript",
      "    Expert, working confidently with complex types and interfaces.",
      "    Zertifiziert: TypeScript, TestDome, Jul 2020, Top 10%",
    ]);
  });

  it("shows 'Copied' in the status region, so screen readers announce it", async () => {
    renderCopy({ "skills.copied": "Kopiert" });
    await click();
    expect(screen.getByRole("status")).toHaveTextContent("Kopiert");
  });
});
