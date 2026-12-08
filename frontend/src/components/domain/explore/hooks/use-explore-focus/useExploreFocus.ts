import { useEffect, useState } from "octane";
import { expandedExplore, pathOf } from "../../../../../hooks/use-route";
import type { TPanelId } from "../../../../../hooks/use-route";
import type { TRefObject } from "../../types";
import { PAGE_HEADING } from "./config";

/**
 * Moves focus when Explore shows another Expanded panel (`expanded`; `null`: none, the Panels):
 * opening (or switching) puts it on the Expanded panel's heading, closing returns it to the Panel
 * that was open. The first render moves nothing.
 */
export function useExploreFocus(expanded: TPanelId | null, root: TRefObject<HTMLElement>): void {
  const [shown, setShown] = useState<{
    current: TPanelId | null;
    before: TPanelId | null | undefined;
  }>({ current: expanded, before: undefined });

  if (expanded !== shown.current) {
    setShown({ current: expanded, before: shown.current });
  }

  useEffect(() => {
    const { current, before } = shown;
    if (before === undefined) return;
    if (current) {
      root.current?.querySelector<HTMLElement>(PAGE_HEADING)?.focus();
    } else if (before) {
      root.current
        ?.querySelector<HTMLElement>(`a[href="${pathOf(expandedExplore(before))}"]`)
        ?.focus();
    }
  }, [shown, root]);
}
