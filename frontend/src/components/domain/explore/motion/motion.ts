import { createScope } from "octane/signals";
import { NOT_STARTED, isBusy, routeChanged, scrollingUp, titleFaded } from "./state";
import type { TExploreState, TPanelId } from "../../../../hooks/use-route";
import type { TExploreMotionState } from "./types";

/**
 * Explore's motion, shared by its components: there is one Explore in the document. The state is
 * a value in one signal; the rules for changing it are in `state.ts`. A change of route is played
 * by the browser as a View Transition (the Slot's stylesheet), so none of it is kept here.
 */
const scope = createScope({ scopeKey: "explore-motion" });
const state$ = scope.signal$<TExploreMotionState>("state", NOT_STARTED);

/** The entrance is playing or the page scrolls up: Explore ignores clicks. */
export const busy$ = scope.derived$("busy", () => isBusy(state$.get()));
/** Explore's entrance is playing. */
export const entering$ = scope.derived$("entering", () => state$.get().titles.length > 0);
/** The route changed to `explore`; the first one starts Explore. */
export const go = (explore: TExploreState, reducedMotion: boolean) =>
  state$.set((state) => routeChanged(state, explore, reducedMotion));
/** The page starts scrolling up before a switch: Explore ignores clicks until it has. */
export const scrollStarted = () => state$.set((state) => scrollingUp(state, true));
/** The page has scrolled up. */
export const scrollEnded = () => state$.set((state) => scrollingUp(state, false));
/** The title of `panel` ended its fade-in of the entrance. */
export const titleShown = (panel: TPanelId) => state$.set((state) => titleFaded(state, panel));
/** Explore is gone: the next one starts from scratch. */
export const reset = () => state$.set(NOT_STARTED);
