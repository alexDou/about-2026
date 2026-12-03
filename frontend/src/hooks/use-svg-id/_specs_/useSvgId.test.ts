import { renderHook } from "@octanejs/testing-library";
import { describe, expect, it } from "vitest";
import { useSvgId } from "..";

describe("useSvgId", () => {
  it("gives an id of word characters and hyphens only, safe in url(#…) and href", () => {
    const { result } = renderHook(() => useSvgId());
    expect(result.current).toMatch(/^[\w-]+$/);
  });

  it("gives each call site its own id", () => {
    const { result } = renderHook(() => [useSvgId(), useSvgId()]);
    const [first, second] = result.current;
    expect(first).not.toBe(second);
  });

  it("keeps the same id across renders", () => {
    const { result, rerender } = renderHook(() => useSvgId());
    const before = result.current;
    rerender();
    expect(result.current).toBe(before);
  });
});
