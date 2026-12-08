---
paths: ["frontend/**/*.{ts,tsx,tsrx}"]
---
# Octane: what differs from React

Condensed from https://octanejs.dev/docs (fetched 2026-11-07, Octane 0.16.7). Octane is React 19's component and hook API, compiled ahead of time into template clones and direct DOM writes: no virtual DOM, no diffing. **Anything not listed here behaves like React 19.** Octane is beta, so its APIs can still change. Look up a detail on the page linked in each heading.

## In this project

- Write `class`, not `className`.
- Leave out dependency arrays on built-in hooks; write one only when you need exact control over when it reruns. oxlint's `react/hooks` (rules of hooks) is off in `.oxlintrc.json`; `react-hooks/exhaustive-deps` stays on and needs a disable comment where Octane infers the dependencies.
- Strong mode is off (`OctaneRspackPlugin` runs without `strong`, no file has `'use strong'`).
- Styling is CSS Modules, not Octane's scoped `<style>` blocks.

## Roots and rendering ([core-apis](https://octanejs.dev/docs/core-apis))

- `createRoot(el).render(App, props)` and `hydrateRoot(el, App)` take the component and its props, not an element.
- `createPortal(Component, target, props)` takes the same component + props shape. Events bubble through the logical tree (context crosses too), while listeners added with `addEventListener` follow the physical DOM.
- A `<title>` rendered anywhere is hoisted into `<head>`.

## Hooks ([differences-from-react](https://octanejs.dev/docs/differences-from-react))

- **No rules of hooks.** The compiler gives each call site its own slot, so a hook can sit behind a condition or after an early return. A skipped hook keeps its state. An effect a render returned before reaching is cleaned up, and it runs again once a render reaches it.
- **Exception:** a slot-keyed hook inside a plain JS loop is a compile error. Use a keyed `@for` or a child component instead. `use()` and `useContext` are exempt.
- **Dependency arrays are optional** on `useEffect`, `useLayoutEffect`, `useInsertionEffect`, `useMemo`, `useCallback` and `useImperativeHandle`. When omitted, the compiler infers them from the closure and knows that setters, dispatchers, refs and state getters are stable.
  - An explicit array keeps React's meaning (`[]` = mount only). `null` = every render.
  - Built-in hook calls infer their dependencies in every compiled module, `.ts` custom hooks included.
  - A *call to a custom wrapper hook* infers only when the wrapper is declared locally in a `.tsrx`/`.tsx` module and passes its callback and last parameter straight through. Imported wrappers, method-style wrappers, wrappers declared in `.ts` files and wrappers that transform their arguments all need an explicit list.
  - Never list an Effect Event (`useEffectEvent`) as a dependency.
- `useState` and `useReducer` return a stable third item: `[value, set, getValue]`. `getValue()` reads the latest scheduled state without subscribing. Use it in async or delayed callbacks instead of mirroring state into a ref.
- Octane-only hooks and helpers (all from `octane`):
  - `useLinkedState(source, (next, prev) => value, opts?)`: editable state that resets or adjusts as soon as `source` changes. `prev` is `{ source, value }`, or `undefined` on first render. It replaces "sync a prop into state with an effect".
  - `useLazyRef(factory)`: a ref whose value is created once. It replaces `if (ref.current === null) ref.current = create()`.
  - `useLayoutSnapshot(() => measure(), { initial, equal? })`: renders from a DOM measurement taken after commit and before paint. It replaces `useLayoutEffect(() => setX(measure()))`, but does not observe resizes between commits.
  - `createResizeObserver(cb)`: a native `ResizeObserver` that delivers coalesced entries in a separate task. Use it whenever a resize callback sets state or writes layout; it avoids the "ResizeObserver loop completed" error. Clean up with the returned instance's `disconnect()` or `unobserve()`.
- `useRef(fn)` stores the function itself.

## Events and forms

- Handlers receive the browser's real `Event` (delegated, no synthetic layer). Capture, `stopPropagation()` and native mouse/pointer enter/leave all work.
- **Text fields: `onInput` for every edit.** `onChange` is the native `change` event, which fires on commit, usually on blur. There are no synthetic `onChange`, `onBeforeInput` or `onSelect`.
  - The compiler warns with `OCTANE_NATIVE_TEXT_ONCHANGE`. Fix it with `onInput` (or `onInputCapture`).
  - For a deliberate save-on-blur, keep `onChange` and add the non-rendered `suppressNativeChangeWarning` prop.
  - None of this applies to `select`, checkbox, radio, file or custom elements, or to component props named `onChange`.
- Controlled `value`/`checked` behave exactly like React. `defaultValue`/`defaultChecked` are the uncontrolled form.
- Checkbox and radio events fire in the native order: `click` → `input` → non-cancelable `change`. Calling `preventDefault()` in `onChange` cannot undo the toggle; cancel in `onClick` instead.
- `useActionState`, `useFormStatus`, `useOptimistic` and `requestFormReset(form)` work as in React. One difference: a rejected action does not cancel the actions queued after it.

## Props, refs, context

- `class` composes clsx-style from strings, arrays, objects and nesting, with falsy values dropped. `['a','b']` renders `"a b"`; React would give `"a,b"`.
- `ref` is an ordinary prop on components. There is no `forwardRef` and no `createRef`. Pass `ref={[a, b]}` to attach several refs.
- Provide context by rendering it directly: `<Theme value={v}>`. `Theme.Provider` is unsupported (`OCTANE_CONTEXT_PROVIDER`). `use(Theme)` and `useContext(Theme)` are equivalent.

## Async, Suspense, errors

- Creating a promise during render is the supported pattern. The compiler memoizes each promise that feeds a `use()` (`.then` chains included), keyed on its real inputs. Leave out React's `cache()`, and keep fetches in render rather than hoisting them into effects or state.
- Independent `use()` calls start in parallel and suspend once. Dependent ones stay sequential.
- No class components, so error boundaries are `@try { } @pending { } @catch (error, reset) { }` in `.tsrx`, or the `ErrorBoundary fallback={…}` component. Uncaught errors go to `console.error`.
- Production builds shorten framework errors to Octane's own codes (not React's numbers). Decode them at https://octanejs.dev/errors or with `octane explain '<message>'`.

## Scheduling

- Urgent updates are batched in a microtask, and transition updates render in a later task. Every render runs to completion: no lanes, no time slicing, no selective hydration.
- `isPending` commits first, so the browser can paint it before the transition renders. `flushSync` drains the whole update queue.
- `useDeferredValue` renders can't be interrupted, so wrap the slow child in `memo`.

## Left out on purpose

Class components, legacy roots, Server Components / RSC / `cache()`, `StrictMode` double-invoke, `Profiler`, `SuspenseList`, `forwardRef`, `createRef`, and most `React.Children` utilities (keyed `@for` is the collection API). `Activity`, `ViewTransition`, `lazy`, `memo`, `useId`, `useSyncExternalStore` and the resource hints (`preload`, `preinit`, `preconnect`, `prefetchDNS`) all exist.

## Signals ([signals](https://octanejs.dev/docs/signals))

- `signal$`, `derived$` (can be async; inside, `await read(x$)` keeps tracking) and `query$(select, load)` (return `skip` from `select` to stay idle) come from `octane/signals`. `useSignal$` comes from `octane/signals/client`.
- Handles have `.get()`, which subscribes when called during render, and `.set(v | fn)`, `.latest(fallback)`, `.snapshot()` (idle, pending, ready or error) and `.refetch()` / `.reset()`. `optimistic$` / `action$` serve optimistic saves.
- A handle, and any function that returns handles, has a name ending in `$` (`busy$`); the compiler refuses otherwise.
- Every module that reads a handle while rendering has a runtime import from `octane/signals*`: `import "octane/signals";` when it imports nothing else from there (allowed in `.oxlintrc.json`).
- Write a signal from event handlers and effects. A render, a commit or a layout effect only reads it. Create signals at module level.
- A `derived$` renders its readers again whenever one of its inputs changes, even when its own value does not. Cheap here; do not rely on it to skip renders.
- Tests: the pure state functions get plain values; a component test sets the signals through the module's own functions and asserts on the state or on what shows; a test file whose owner never unmounts resets the module in `afterEach`.

## React libraries ([bindings](https://octanejs.dev/docs/bindings), [react-compat](https://octanejs.dev/docs/react-compat))

- React-facing libraries don't run on Octane. Install the `@octanejs/*` port, which keeps the library's API under a new import path (`zustand` → `@octanejs/zustand`). `pnpm dlx @octanejs/cli add <react-pkg>` finds the port and lists how it diverges from upstream. Ports are beta, so check that the part you need is covered.
- Ports in use: `@octanejs/testing-library` (`render(Component, { props })`) and `@octanejs/tanstack-router`. There is **no react-intl port**: messages go through `@formatjs/intl`.
- A library with no port can run inside `ReactCompat` from `octane/react`. That bundles real React 19.2+ and creates a separate root per island.
- CLI (`pnpm dlx @octanejs/cli …`): `doctor` checks the setup, `analyze` reports every compiler diagnostic, `explain` decodes an error.
