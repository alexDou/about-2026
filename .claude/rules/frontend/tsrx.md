---
paths: ["frontend/**/*.{ts,tsx,tsrx}"]
---
# TSRX: component syntax

Syntax: https://tsrx.dev/features. Octane's notes: https://octanejs.dev/docs/tsrx-vs-tsx.

- Every component file is `.tsrx`, never `.tsx`: a `.tsx` component compiles to element descriptors instead of templates. Hooks, services, utils, types and tests stay `.ts`.
- Body form: `export function Name(props: TNameProps) @{ setup statements…; <one output node> }`. Setup first, then exactly one output node (element, fragment, or a control-flow block).
- Markup branches and loops are blocks, in place of `&&`, ternaries and `.map()` (those still compile, so nothing else catches them): `@if (…) { } @else { }`, `@for (const item of items; index i; key item.id) { } @empty { }`, `@switch`, `@try { } @pending { } @catch (e, reset) { }`.
- Inside a block, a bare expression statement is setup and renders nothing: `@if (x) { value; }` outputs nothing; write `<>{value}</>`.
- Use a text hole `{expr as string}` when the compiler can't prove `expr` is a string (literals and string concatenation need no cast). Leave `{expr}` bare for any renderable value. The cast only affects compilation.
- Comments between children are `//` or `/* */`, not `{/* */}`.
