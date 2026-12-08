---
paths: ["frontend/**/*.{ts,tsx,tsrx,css,mjs}"]
---
# This app: routing, Explore, shared state

## Document title

- A screen sets its title by rendering `DocumentTitle`, never a `<title>`: the static title in `index.html` comes first in `<head>`, so a rendered one never shows.
- One `DocumentTitle` is mounted at a time.

## Routing

- Routes are code-defined (ADR 0004), with no file-based routes or route generator. The router matches the URL and renders the screen; no component switches on the route to pick what to show.
- `hooks/use-route` is the one place that imports `@octanejs/tanstack-router`, and it imports no page: pages come in as `createAppRouter` options.
- In-app navigation is a plain `<a href>` with `link(explore)`'s `onClick`, so a modified click is left to the browser.
- Every route change plays the same transition. The site keeps no record of what caused it (no `userTriggered` flag).
- `@tanstack/router-core` is a direct dependency only so `StaticDataRouteOption` can be typed. It is pinned to the version `@octanejs/tanstack-router` pins: move both together.
- Navigation is asynchronous: a test that clicks a link or renders a route tree waits for it (`await router.load()` inside `act`, `waitFor`, `findBy…`). A routed component is tested inside `RouterProvider` with a `testRouter` and stub pages.

## Explore

- The route decides what Explore shows. Explore's motion module (`motion/motion.ts`) holds only what the route does not know: the entrance still playing, the scroll before a switch.
- Explore renders what the route says, at once. A route change animates as a browser View Transition, in CSS only: no JS stages, `transitionend` reporting, timers or `getAnimations`.
- All View Transition CSS lives in the Slot's stylesheet. The `view-transition-class` names stay global: write them `:global(.slot__view)` inside `::view-transition-*()`.
- The old views are never shown: a native-Wayland Brave paints fading old snapshots as white boxes.
- Reduced motion sets `animation: none` on every View Transition pseudo-element, and plays no entrance.
- A click on a Stripe from a scrolled page scrolls up first and changes the route once the page is at the top: the route change removes the page, and the browser would clamp the scroll with it.
- jsdom has no View Transitions: unit tests check what shows after a route change and the transition types; the animation itself shows only in a real browser with motion on.
- E2E contexts run with reduced motion. A scenario about motion starts with `Given the visitor accepts motion`.
