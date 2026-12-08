import "octane/signals";
import { useEffect } from "octane";
import { health$, checkHealth, checkHealthOnce } from "../../health";
import type { TApiHealth } from "../../types";
import type { TUseApiHealthOptions } from "./types";

/**
 * The backend's shared health. The first component to mount makes the page load's request; one
 * that passes `recheck` asks again each time it mounts, so a recovered backend shows up.
 */
export function useApiHealth({ recheck = false }: TUseApiHealthOptions = {}): TApiHealth {
  useEffect(() => {
    if (recheck) checkHealth();
    else checkHealthOnce();
  });

  return health$.get();
}
