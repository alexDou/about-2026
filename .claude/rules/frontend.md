---
paths: ["frontend/**/*.{ts,tsx,tsrx,css,mjs}"]
---
# Frontend: Octane, TSRX, TypeScript 7, Oxc toolchain

## Components are TSRX (`.tsrx`)

Syntax: https://tsrx.dev/features.

- Every component file is `.tsrx`. Hooks, services, utils, types and tests stay `.ts`. Don't add `.tsx` components: they compile to element descriptors instead of templates, and Strong mode refuses them (`OCTANE_STRONG_TSX_MODULE`).
- Body form: `export function Name(props: NameProps) @{ setup statements…; <one output node> }`. Setup first, then exactly one output node (element, fragment, or a control-flow block). Nothing after it.
- Control flow uses blocks, not JSX tricks:
  - `@if (a) { … } @else if (b) { … } @else { … }` instead of `&&` / ternaries
  - `@for (const item of items; index i; key item.id) { … } @empty { … }` instead of `.map()`
  - `@switch (x) { @case 'a': { … } @default: { … } }`, `@try { … } @pending { … } @catch (e, reset) { … }`
  - No `return`/`break`/`continue` inside these blocks. For guard returns, use a plain function body with `return <X />`.
- Comments between children are `//` or `/* */`, not `{/* */}`.
- Import `.tsrx` modules with the extension: `export { Name } from "./Name.tsrx";`.

## Project specific choices:

- Write `class`, not `className`.
- Omit dependency arrays on built-in hooks. Write one only when you need exact control over when it reruns.
- Octane has no rules of hooks (each call site has its own slot), so `react/hooks` is off in `.oxlintrc.json`: a hook may follow an early return without a disable comment. `react-hooks/exhaustive-deps` stays on, a separate rule, and still needs a disable comment where Octane infers the dependencies.
- Test with `@octanejs/testing-library` (`render(Component, { props })`).
- E2E contexts run with reduced motion, so Explore's entrance does not disturb measurements. A scenario about motion starts with `Given the visitor accepts motion`.
- Document title: `index.html` carries the static site title, shown until JS runs and on every screen that sets none. A rendered `<title>` lands after it in `<head>` and never shows, so a screen renders `DocumentTitle` (`components/shared/document-title/`) with a page key from `DOCUMENT_TITLE_PAGES`. It renders nothing: `useDocumentTitle` inside it sets the title and restores the previous one on cleanup. Mount one at a time (Explore renders it for the Expanded panel, the Panels' pages render none).

## Declarative, conventional React

- Write declarative React: state, props, context and JSX event props (`onAnimationEnd`, `onClick`). State two or more components need lives in one place (a module of signals, see "Shared state: signals"), not in a hook that reads the DOM.
- Do not reach for the DOM or the browser's animation state to learn what the UI is doing: no `addEventListener` on elements, `getAnimations`, `querySelector`, `requestAnimationFrame` loops or imperative `.focus()` calls. A component that knows something reports it through a prop or context.
- Imperative code is the exception: it needs the user's agreement before it is written, each time. When a browser API leaves no declarative way (a `meta` tag, `scrollTo`, a global key listener), say so and ask first.
- Where an effect is left, it only syncs state with something outside React, and cleans up after itself.

## Pages, hooks and small components

- A page describes the top-level logic. it can initialise services, use authentication or context wrappers, decide with branch of domain components to load depending on the route etc. It calls hooks speringly, serving the page obligations.
- A hook isolates side effects: a network call, a resource read, complex async logic incl. react native use hooks. When you see 2 or more hooks in a component think if it makes sense to create a hook.
- Build small components and delegate to them to render UI part that fits a boundary. eg, asection that renders benefits could live in a `Benefits` component.
- A page does not translate. A domain or shared component takes the id of its message (a `MessageId` prop: `<ExpandedPanelHeader title="explore.panel.skills.title" />`) and formats it inside with `useIntl`. A component that renders a list takes the list and loops inside (`<SkillGroups groups={SKILLS_CONTENT.groups} />`), not a `@for` in the page.
- `components/ui/` is a component library, like MUI: it knows nothing of the app's i18n. A ui component takes plain text (`Heading`'s `text`, `WalkingToggle`'s `labels`, `SocialLinks`' profile labels), never a `MessageId`, and never calls `useIntl` or imports from `i18n/`. The domain or shared component that renders it formats the text.

## Shared state: signals

- State several components read and change is an Octane signal, shared as a module: the module holds one scope (`createScope`), one signal whose value is the state, derived signals for what components read, and plain functions that change it. Components import the handles and the functions directly; no context, no props for it. Example: `components/domain/explore/motion/motion.ts`. Use it where the thing is one per document (one Explore). Keep the rules of the state in plain pure functions next to it (`state.ts`), tested without the framework.
- The route decides what shows, as the router does for the page: Explore renders from `useRoute().explore`. The shared state holds only what the route does not know (the entrance still playing, the scroll before a switch).
- The backend's health is the other such module (`components/domain/api-status/health.ts`): one request at a time, `checkHealthOnce` for the page load, `checkHealth` to ask again; the last health stays while it asks. `useApiHealth()` reads it, and `OfflineNote` (Chat with me and Contact) asks again each time it appears. The request in flight is a plain module variable, since it is not state anyone renders.
- State that belongs to a mount resets when its owner unmounts (`useEffect(() => reset, [])`), so the next mount starts from scratch.
- A handle, and any function that returns handles, has a name ending in `$` (`busy$`); the compiler refuses otherwise.
- Every module that reads a handle while rendering has a runtime `import "octane/signals";` (allowed in `.oxlintrc.json`).
- A signal is written from event handlers and effects, not while a component renders or commits: not in a layout effect, and signals cannot be created during a render either (module level is fine).
- A `derived$` renders its readers again whenever one of its inputs changes, even when its own value does not. Cheap here; do not rely on it to skip renders.
- Tests: the pure functions are unit-tested with plain values; a component test sets the signals through the module's own functions (`go(...)`) and asserts on the state or on what shows; a test file resets in `afterEach` where no Explore unmounts. Integration tests check what a visitor sees (`ExploreNavigation.test.ts`).

## No hardcoded values

- Strong preference: a value with a meaning (a kind, a state, a tone) is a named constant in the chunk's `config.ts`, as an `as const` object, with its type derived from it (`(typeof EXPLORE_KIND)[keyof typeof EXPLORE_KIND]`). Code compares and assigns through the constant (`EXPLORE_KIND.expanded`), never through a string spelled out again.
- Examples: `EXPLORE_KIND` (`hooks/use-route/config.ts`), `CHANGE_KINDS` (Explore), `SLOT_VIEWS` (Slot), `API_HEALTH` (ApiStatus), `STATUS_TONES` (StatusBadge), DOM selectors as named constants.
- Fine as written: message ids (typed `MessageId`), CSS Module class keys (`styles["panel__title"]`), Web API names used once where the API is called (`"keydown"`), values that mirror the backend contract, and the expected values in tests (a test may also use the constants).
- A constant module and its types module do not import each other both ways: the types derive from the constants, and the constants never import the types (see "Imports form no cycles").

## Routing

- Routing runs on `@octanejs/tanstack-router` (ADR 0004) with code-defined routes. Do not add file-based routes or a route generator. The router matches the URL and renders the screen: no component switches on the route to pick what to show.
- Route tree: the root route's component is `App` (messages and an `Outlet`); `/` is the Landing; Explore is a pathless layout route (its component `ExplorePage`, from `pages/explore/`) whose `Outlet` shows the Expanded panel's page; `/explore` and one route per Panel sit under it, and a Panel route carries `staticData: { panel }`. The tree lives in `hooks/useRoute/router.ts` (`createAppRouter`) and takes its components as required options, so it imports no page. `app/router.ts` (`createSiteRouter`) supplies the real ones.
- `hooks/use-route` is the one place that imports `@octanejs/tanstack-router`: `useRoute()` gives `{ explore, navigate, link }` (`explore` is the Explore state of the matched route; the default Explore where no Explore shows), and the index re-exports `Outlet` and `RouterProvider`. Test helpers, exported like `intlWrapper` (the production bundle tree-shakes them out): `testRouter({ explore, pages, … })` makes a router whose components render nothing unless named, `routerWrapper` puts one in context, and `test-setup.ts` destroys every `testRouter` history after each test.
- An `ExploreState` is what `navigate` and `link` take. Panel titles and Stripes are plain `<a href>` elements with `link(explore)`'s `onClick` (a plain click navigates in the app, a modified click is left to the browser).
- The site keeps no record of what caused a route change: every change plays the same transition. Do not bring back a `userTriggered` flag.
- Navigation is asynchronous: tests that click a link or render a route tree wait for it (`await router.load()` inside `act`, `waitFor`, `findBy…`). A test of a routed component renders `RouterProvider` with a `testRouter` and stub pages.
- `@tanstack/router-core` is a direct dependency, pinned to the version the binding pins, only so `StaticDataRouteOption` can be typed (`hooks/useRoute/types.ts`). Move both together.
- A visit to a path with a trailing slash is replaced where the router is made, and an unknown path by a catch-all route, both without a history entry.

## Explore's motion

- Every Panel has one `Slot` (`components/domain/explore/slot/`): its `<li>` keeps the tone and the size, and the view inside (Panel, Stripe or Expanded panel) is one wrapper. Explore renders what the route says, at once.
- A change of route plays as a browser View Transition. The router starts it (`defaultViewTransition`, passed as `viewTransition` to `createAppRouter`) with a type from `exploreViewTransition` (Explore `utils.ts`): `open`, `close` or `switch` (`CHANGE_KINDS`), none to or from a screen with no Explore. No JS follows the animation: no stages, no `transitionend` reporting, no timers, no `getAnimations`.
- All View Transition CSS is in the Slot's stylesheet. Each slot and its view have a `view-transition-name` by tone and a `view-transition-class` (`slot`, `slot__view`). The slot's colour box stretches with its group; the old views are never shown (a native-Wayland Brave painted fading old snapshots as white boxes), the new views fade in after the resize on desktop. Switch and all of mobile only resize. Rules by type are `:root:active-view-transition-type(open)::view-transition-*`. Reduced motion sets `animation: none` on every pseudo-element. Without the API the change is instant.
- Explore's motion is a module of signals (`components/domain/explore/motion/motion.ts`): `busy$`, `entering$` and the functions `go`, `titleShown`, `scrollStarted`, `scrollEnded`, `reset`. `state.ts` holds the pure state functions. `useExploreSync(explore)` is Explore's one hook for it: the route into `go`, `reset` on unmount.
- The entrance is the titles' fade-in: each Panel reports `onAnimationEnd` of its title, and the entrance plays until all five have. Only a slot that shows the Panel unfolds. Opening a Panel ends it, so Panels that come back do not replay it. With reduced motion there is no entrance.
- A click on a Stripe from a scrolled page scrolls up first (`scrollingUpFirst`) and changes the route when the page has: the route change removes the page, and the browser would clamp the scroll with it. Back and Forward do not wait for a scroll.
- Explore is `busy` while the entrance plays or the page scrolls up; clicks, the close button and Escape are ignored then (`ignoredWhileBusy`). During a View Transition the browser's overlay takes the mouse clicks; the keyboard is not blocked, so Escape mid-open closes.
- The durations are the `--seq-*` and `--enter-*` custom properties in `styles/tokens.css`. `useExploreFocus` moves focus when the route shows another Expanded panel.
- Tests: jsdom has no View Transitions, so unit tests check what shows after a change of route (`_specs_/ExploreNavigation.test.ts`), the transition types (`transitionTypes.test.ts`) and the entrance, firing `animationend` on the titles by hand (`ExploreEntrance.test.ts`). The animation itself can only be checked in a real browser with motion on.

## Domain code stays in its domain

- A hook, type, constant or helper that carries one domain's concepts lives in that domain's chunk, `components/domain/<Name>/` (`hooks/`, `types.ts`, `config.ts`), however many chunks use it. Example: `ApiStatus` owns `useApiHealth` and the `ApiHealth` type.
- Other chunks reach domain code through the domain's `index.ts`.
- The global `hooks/` and `utils/` hold domain-agnostic or app-wide code only: `useAnimationFrame`, `useEscapeKey`, `useIntl`, and `useRoute`, because navigation is site-wide even though it names the Panels and Explore state.

## Import paths

- `@/` is `src/` (tsconfig `paths`, rspack and vitest `alias`; `tools/import-cycles.ts` follows it). Use it where a relative path would climb three levels or more (`@/hooks/use-intl`, not `../../../hooks/use-intl`). Files of the same chunk and its neighbours stay relative.

## Imports form no cycles

- The import graph is acyclic. Type-only imports and re-exports count.
- `pnpm cycles` (`tools/import-cycles.ts`) checks `src`, `e2e` and `tools` in the gate. oxlint's `import/no-cycle` cannot follow `.tsrx` imports, so it covers `.ts` modules only.
- Break a cycle by moving the shared piece into a module both sides import: types into `types.ts`, constants into `config.ts`.

## Styling

- CSS Modules only (`styles.module.css`), not Octane's scoped `<style>` blocks or themes. No Tailwind, no CSS-in-JS.
- Pass dynamic values through CSS custom properties set on a class, or SVG attributes.
- Global tokens live in `src/styles/`.

### Layout

- Layout is flex or grid. A child fills its parent by being a stretched grid or flex item, not with `position: absolute; inset: 0` or `width/height: 100%`. This is a strong preference, not a ban: where stretching cannot reach the element (a rule among auto-width items), `width: 100%` is fine, with a comment saying why.
- `position: relative | absolute | fixed`, with its offsets and `z-index`, only where flex and grid cannot do the job. A comment says why.
  - To stack two things on top of each other, put them in one grid cell (`grid-area: 1 / 1`).
  - To hang something above or below an element without moving it, make them grid rows around it (`grid-template-rows: 1fr auto 1fr`, the element in the middle row).
  - Allowed: `position: sticky` for what must stay in view while the page scrolls (the Stripes, the close button), and the `::view-transition-*` pseudo-elements, which the browser positions itself.
- Never `height: 0` (or `width: 0`) on a visible element to take it out of the flow. Give it its room and change its neighbours' spacing.

### Class names

- A class name is lowercase chunks: the module's name, then what the class does. The module's name is its component's name in kebab-case, which is its folder's name (`structure.md`, "Naming"): `Slot` → `slot`, `ExpandedPanel` → `expanded-panel`. A page is the one difference: its folder drops `Page`, its class keeps it (`AboutPage` in `pages/about/` → `about-page`).
- Nesting and variants follow BEM. The module's root element is the block (`.expanded-panel`). A part inside it is an element, `block__part` (`.expanded-panel__close-bar`). A variant is a modifier, `block--variant` or `block__part--variant` (`.slot--stripe`, `.slot__view--hidden`). Words inside a chunk are joined by `-`.
- An element hangs off the block, never off another element: `.stripe__link`, not `.stripe__title__link`.
- Every class of a module starts with its block, so a class read alone says where it lives. A modifier is always used next to its base class (`class={[styles["slot"], styles["slot--stripe"]]}`; Octane composes a `class` array and drops falsy entries, so a conditional class is `cond && styles["…"]` in the array).
- The CSS Module keys are the class names as written: `styles["slot__view--hidden"]`. Rspack and Vitest export them as-is, no camelCase. A variant picked at runtime builds the key from its constant: ``styles[`slot--${tone}`]``.
- The same names serve as `view-transition-class` values, which stay global: write them `:global(.slot__view)` inside `::view-transition-*()`.

## Toolchain (Oxc only)

- Package manager: **pnpm only** (`pnpm`, `pnpm exec`, `pnpm dlx`, `pnpm view`). Never `npm` or `npx`.
- TS is stripped by `tools/oxc-loader.mjs` (oxc-transform), JS minified by `tools/oxc-minify-plugin.mjs` (oxc-minify), CSS by Lightning CSS.
- `@octanejs/tanstack-router` ships TypeScript source, so the Oxc loader rule in `rspack.config.ts` includes it (every other package in `node_modules` is skipped), and tsconfig does not set `erasableSyntaxOnly` because tsrs type-checks that source too and it uses a parameter property. Oxc strips such syntax, so the build is unaffected. oxlint's `typescript/parameter-properties` keeps parameter properties out of our own code; enums and namespaces are not checked.
- Type checking: `tsrs --noEmit --fast --runExternalCode` (`pnpm typecheck`). `.tsrx` reaches tsrs through `@tsrx/content-mapper` (tsconfig `contentMappers` + `tsrx.compiler`). There is no `tsc`.
- `tools/octane-tsrx-mapper` is a 2-line shim: the mapper calls `compile_to_volar_mappings`, octane exports `compileToVolarMappings`. Remove it once upstream agrees on the name.
- Lint `oxlint`, format `oxfmt`, both from `@tsrx/oxc` (the only package that provides them). Never add the standalone `oxlint`/`oxfmt` packages: they shadow the `.tsrx`-aware binaries and skip every `.tsrx` file.
- Never add SWC, Babel, esbuild or a second transpiler. Prefer an Oxc tool whenever one exists.
- Message files in `src/i18n/` are FormatJS AST JSON, and the bundle has no ICU parser (`no-parser` alias in `rspack.config.ts`). There is no build step. To add or edit a message, write it as an ICU string in a scratch file `{ "id": "…" }` outside the repo, run `pnpm dlx @formatjs/cli compile <file> --format simple --ast`, and paste the output into the area file. Tests check that every message formats; test overrides (`intlWrapper`) take ICU strings.

## Types

- `type` aliases for props and data shapes, kept in the chunk's `types.ts`.
- Types that mirror backend responses follow `.claude/rules/api-contract.md`.
