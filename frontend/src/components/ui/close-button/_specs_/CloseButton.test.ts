import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { CloseButton } from "..";

describe("CloseButton", () => {
  it("is a button named and titled by its label", () => {
    render(CloseButton, { props: { label: "Close Skills", onClick: () => {} } });
    const button = screen.getByRole("button", { name: "Close Skills" });
    expect(button).toHaveAttribute("title", "Close Skills");
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn<() => void>();
    render(CloseButton, { props: { label: "Close Skills", onClick } });
    fireEvent.click(screen.getByRole("button", { name: "Close Skills" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("draws a filled circle, an outer and an inner ring and an (x), hidden from screen readers", () => {
    const { container } = render(CloseButton, { props: { label: "Close", onClick: () => {} } });
    const svg = container.querySelector("button > svg.close-button__icon")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg.querySelector(".close-button__fill")).toBeInTheDocument();
    const rings = [...svg.querySelectorAll(".close-button__ring")];
    expect(rings).toHaveLength(2);
    const [outer, inner] = rings.map((ring) => Number(ring.getAttribute("r")));
    expect(outer).toBeGreaterThan(inner!);
    expect(svg.querySelector(".close-button__cross")).toBeInTheDocument();
  });

  it("is transparent and drawn in the text colour when no tone is given", () => {
    render(CloseButton, { props: { label: "Close", onClick: () => {} } });
    expect(screen.getByRole("button").getAttribute("class")).toBe("close-button");
  });

  it("takes a Panel's tone: its colour for the circle, its text colour for the rings and (x)", () => {
    render(CloseButton, { props: { label: "Close", onClick: () => {}, tone: "blue" } });
    expect(screen.getByRole("button")).toHaveClass("close-button", "close-button--blue");
  });
});
