import { useId } from "octane";

/**
 * An id unique to the call site and stable across renders, with word characters and hyphens only,
 * so it works inside `url(#…)` and `href="#…"` (a clip, a gradient, a filter, a `<use>`).
 */
export function useSvgId(): string {
  const id = useId();
  return id.replace(/[^\w-]/g, "");
}
