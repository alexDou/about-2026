import { fireEvent, render, screen } from "@octanejs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { intlWrapper } from "@/i18n";
import { AnimatedLogo } from "../AnimatedLogo.tsrx";
import { WEAVE_SETTINGS } from "../config";

describe("AnimatedLogo", () => {
  it("renders one drawn path per weave line", () => {
    const { container } = render(AnimatedLogo, {
      props: { label: "landing.logo.label" },
      wrapper: intlWrapper(),
    });
    const ring = container.querySelectorAll('[data-part="ring"] path');
    const line = container.querySelectorAll('[data-part="line"] path');
    expect(ring).toHaveLength(WEAVE_SETTINGS.ring.weave);
    expect(line).toHaveLength(WEAVE_SETTINGS.line.weave);
    expect(ring[0]?.getAttribute("d")).toMatch(/^M/);
  });

  it("shows only the weave: no wordmark or other image inside the O", () => {
    const { container } = render(AnimatedLogo, {
      props: { label: "landing.logo.label" },
      wrapper: intlWrapper(),
    });
    expect(container.querySelector("image")).toBeNull();
    expect(container.querySelector('[data-part="wordmark"]')).toBeNull();
  });

  it("is a button named by its message that calls onClick", () => {
    const onClick = vi.fn<(event: MouseEvent) => void>();
    render(AnimatedLogo, {
      props: { label: "landing.logo.label", onClick },
      wrapper: intlWrapper({ "landing.logo.label": "Home" }),
    });
    fireEvent.click(screen.getByRole("button", { name: "Home" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});
