import { Outlet, RouterContextProvider } from "@octanejs/tanstack-router";
import { createElement } from "octane";
import type { OctaneNode } from "octane";
import { PANEL_IDS } from "./config";
import { createAppRouter } from "./router";
import type { TAppRouter } from "./router";
import type { TAppRouterOptions, TPanelId, TRouteComponent } from "./types";

type TWrapper = (props: { children?: OctaneNode }) => OctaneNode;

const nothing: TRouteComponent = () => null;

/** The routers `testRouter` made, until `destroyTestRouters`. */
const made = new Set<TAppRouter>();

/**
 * Ends the history of every router `testRouter` made: a browser history patches `pushState`, and
 * its `popstate` listener stays until it is destroyed. The test setup calls this after each test.
 */
export function destroyTestRouters(): void {
  made.forEach((router) => router.history.destroy());
  made.clear();
}

/**
 * A router for a test, at the address bar's URL: every component renders nothing (the shell just its
 * `Outlet`) unless `components` names one, and `pages` replaces the page of the Panels it lists.
 */
export function testRouter({
  pages,
  ...components
}: Partial<Omit<TAppRouterOptions, "pages">> & {
  pages?: Partial<Record<TPanelId, TRouteComponent>>;
} = {}): TAppRouter {
  const none = Object.fromEntries(PANEL_IDS.map((panel) => [panel, nothing])) as Record<
    TPanelId,
    TRouteComponent
  >;
  const router = createAppRouter({
    shell: Outlet,
    landing: nothing,
    explore: nothing,
    ...components,
    pages: { ...none, ...pages },
  });
  made.add(router);
  return router;
}

/**
 * A test `wrapper`: the router in context, for components that read or change the route. It does
 * not render the route tree. Pass a `router` that has loaded (`await router.load()`) for tests that
 * read the route; `inner` is another wrapper to nest inside (`intlWrapper()`).
 */
export function routerWrapper(inner?: TWrapper, router: TAppRouter = testRouter()): TWrapper {
  return ({ children }) =>
    createElement(
      RouterContextProvider,
      { router },
      inner ? createElement(inner, null, children) : children,
    );
}
