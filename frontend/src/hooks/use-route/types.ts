import type { OctaneNode } from "octane";
import type { ViewTransitionOptions } from "@tanstack/router-core";
import type { EXPLORE_KIND, EXPLORE_PATH, PANELS, PANEL_PATHS } from "./config";

/** One of Explore's five Panels. */
export type TPanelId = (typeof PANELS)[keyof typeof PANELS];

/** Explore with no Panel open, or with one Expanded panel. */
export type TExploreState =
  | { readonly kind: typeof EXPLORE_KIND.default }
  | { readonly kind: typeof EXPLORE_KIND.expanded; readonly panel: TPanelId };

/** A URL a link or `navigate` leads to: Explore with no Panel open, or an Expanded panel. */
export type TRoutePath = typeof EXPLORE_PATH | (typeof PANEL_PATHS)[TPanelId];

/** What `link(explore)` gives an `<a>`: its real URL, and a click handler for the app. */
export type TRouteLink = {
  href: TRoutePath;
  onClick: (event: MouseEvent) => void;
};

/** What `useRoute()` returns. */
export type TUseRoute = {
  /** What Explore shows: no Panel open, or the Expanded panel the URL names. The default Explore when the URL shows no Explore (the Landing). */
  explore: TExploreState;
  navigate: (explore: TExploreState) => void;
  link: (explore: TExploreState) => TRouteLink;
};

/** A component the router renders for a route. */
export type TRouteComponent = () => OctaneNode;

/** What `createAppRouter` takes: every component the routes render. */
export type TAppRouterOptions = {
  /** The root route's component: it renders the whole site, with an `Outlet` for the screen. */
  shell: TRouteComponent;
  /** The Landing. */
  landing: TRouteComponent;
  /** Explore: its `Outlet` shows the Expanded panel's page. */
  explore: TRouteComponent;
  /** The page of each Panel, shown in Explore's `Outlet` while that Panel is Expanded. */
  pages: Record<TPanelId, TRouteComponent>;
  /**
   * The View Transition every navigation starts, with the types it
   * gets from where it leads (`false`: none). None when left out.
   */
  viewTransition?: TExploreViewTransition;
};

/** A navigation's View Transition: its types, from the URL it leaves and the one it reaches. */
export type TExploreViewTransition = ViewTransitionOptions;

declare module "@tanstack/router-core" {
  /** The Panel a route opens: how Explore knows which one is Expanded. */
  interface StaticDataRouteOption {
    panel?: TPanelId;
  }
}
