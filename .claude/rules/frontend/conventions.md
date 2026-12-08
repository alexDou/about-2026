---
paths: ["frontend/**/*.{ts,tsx,tsrx,css,mjs}"]
---
# Frontend conventions

Rules for any React-style app, independent of its framework, toolchain and domain.

## Declarative React

- Learn what the UI is doing from state, props and context, never from the DOM or the browser's animation state: no `addEventListener` on elements, `getAnimations`, `querySelector`, `requestAnimationFrame` loops or imperative `.focus()`.
- Imperative code needs an explicit approval before it is written, each time. When a browser API leaves no declarative way (eg: `scrollTo`, a global key listener, direct DOM manipulation), say so and propagate to the user.

## Coding

- Use strict mode.
- Across the app we prefer the functional programming way. Pure functions, immutable data, controlled/isolated side effects & mutations, first-class and higher-order functions, composition over inheritance, declarative over imperative coding style.

## Pages, components, hooks

- A page holds the top-level logic: it sets up essentials without which a page cannot effectively operate (eg: services, global state, auth wrappers). It calls hooks sparingly, when it's critically needed, preferring to delegate rendering logic to components down the tree.
- A page does not translate.
- UI library elements, normally living in `components/ui`, do not use domain logic (eg: a Button does not call `useTranslation`). Think of it as internal UI components library.
- A hook isolates a side effect: a network call, resource read, complex async logic.
- Consider hooks consolidation where it makes sense (eg: 2 useStates + useEffect can be merged into a single hook).
- Components are small and focused, with a single responsibility. (eg: a component that renders a products list deals with the list's logic, delegating chunk specific logic to underlying components).

## Shared state

- Use global state sparingly, preferring to dedicate an effort to discovery of responsibility boundaries and keeping shared state inside those boundaries.
- Start with framework native shared state handling (eg: React's Context API). When you notice that native approach is less effective than a third party solution:
  1. propagate the matter
  2. explain your call
  3. suggest a state management library (eg: Redux, Mobx, Zustand, Jotai) suitable for the case.
- For state related side effects use operational split (eg: separate create, read, update, delete operations into separate hooks) and/or event driven approach (eg: pub/sub, event bus, message queue).

## No hardcoded values

- A hardcoded value is a code smell.
- Prefer to take values from routes, props, context, or const objects (eg: { explore: 'EXPLORE', destination: 'DESTINATION' } as const).
- Types derive from the constants; a constants module never imports its types module.
- Certain test scenarios could be an exception of this rule (eg: a wrong or missing value) but it should be clearly documented in the test case.

## Types

- Props and data shapes are `type` aliases in the chunk's `types.ts`.
- Prefer `type` over `interface`, unless you need to extend an existing interface.
- When you can derive a type from a parent's type, do so: `type TProps = TParentProps & { enhance: string }`, `type TProps = TParent['item']`. You can use `Omit` and `Pick`, but once you notice you have to pick or omit too much, prefer to declare a standalone type.
- Default types are null for objects, empty array for arrays, empty string for strings, 0 for numbers, false for booleans. Once you encounter default value check it for a code smell. Use `Nullable`, `NotNullable`, `Optional`, `Required` and other utility types either provided or custom to express the intent of a type.
- Scope global types to a `types/` folder, and chunk-specific types to the chunk's `types.ts`.
- Avoid using `any`.
- Avoid using `unknown` unless absolutely necessary (eg: untrusted input before it is parsed).
- Use discriminated unions so every state is explicit and exhaustive. Enforce exhaustiveness with never.
- Use readonly where applicable. (eg: interface/type properties, ReadonlyArray<T>, readonly T[]).
- Use `as const` to avoid widening and getting narrower types.
- Prefer union literals over enum.
- Prefix interface with `I` (eg: `IUser`, `IProduct`) while types with `T` (eg: `TUser`, `TProduct`).

## Imports

- Use aliases to make imports more readable.
- `@/` is `src/`.
- The import graph is acyclic, type-only imports and re-exports included. Break a cycle by moving the shared piece into a module both sides import: types into `types.ts`, constants into `config.ts`.

## Styling

- CSS Modules only (`styles.module.css`): no Tailwind, no CSS-in-JS, no `style` props, no framework-scoped `<style>` blocks. Pass dynamic values through CSS custom properties set on a class, or SVG attributes.
- Maintain a style schema with global variables.
- Use CSS variables to convey a style convention across the app (eg: a color palette, font settings, spacing scale, animation style and duration).
- Use BEM naming convention for class names. (eg: `block__element--modifier`).
- For class composition, use `classnames` package or an array instead of string concatenation (eg: `className={[styles["block"], isActive && styles["block--active"]]}`).
- Write responsive, mobile-friendly, cross-browser styles by default.
- Refer to latest WCAG guidelines for accessibility and usability.

### Layout

- Layout is flex or grid. A child fills its parent by being a stretched grid or flex item. `width: 100%` is fine only where stretching cannot reach (a rule among auto-width items), with a comment saying why.
- `position: relative | absolute | fixed`, with its offsets and `z-index`, only where flex and grid cannot do the job, with a comment saying why.
- Fine without a comment: `position: sticky` for what must stay in view while the page scrolls, and the `::view-transition-*` pseudo-elements, which the browser positions itself.
- To take a visible element out of the flow, give it its room and change its neighbours' spacing, never `height: 0` or `width: 0`.
- Consider handling variable inner text length by design (eg: `fit-content`, text-wrap, ellipsis, line-clamp, etc.) instead of hardcoding a fixed width or height.
- For elements positioning refer to latest WCAG guidelines for accessibility and usability.

### Class names

- A class name is lowercase chunks: the module's name, then what the class does. The module's name is its component's name in kebab-case, which is its folder's name (eg: `Slot` → `slot`, `ExpandedPanel` → `expanded-panel`). A page's class keeps `Page` though its folder drops it (eg: `AboutPage` in `pages/about/` → `about-page`).
- BEM: the module's root element is the block (`.expanded-panel`), a part is `block__part` (`.expanded-panel__close-bar`), a variant is `block--variant` or `block__part--variant` (`.slot--stripe`, `.slot__view--hidden`). Words inside a chunk are joined by `-`.
- An element hangs off the block: `.stripe__link`, not `.stripe__title__link`. Every class of a module starts with its block, so a class read alone says where it lives.
- A modifier is used next to its base class, as a `class` array: `class={[styles["slot"], isStripe && styles["slot--stripe"]]}`.
- CSS Module keys are the class names as written (`styles["slot__view--hidden"]`, no camelCase). A variant picked at runtime builds the key from its constant: ``styles[`slot--${tone}`]``.
