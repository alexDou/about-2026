---
paths: ["frontend/**/*.{ts,tsx,tsrx,css,mjs}"]
---
# Oxc toolchain

- Oxc does every job it has a tool for. One transpiler only: SWC, Babel and esbuild stay out.
- `oxlint` and `oxfmt` come from `@tsrx/oxc`, the only package whose binaries read `.tsrx`. The standalone `oxlint`/`oxfmt` packages would shadow them and skip every `.tsrx` file.
- A dependency that ships TypeScript source goes into the Oxc loader's `include` in `rspack.config.ts`, as `@octanejs/tanstack-router` does.
- tsconfig leaves out `erasableSyntaxOnly`: tsrs also checks the router's TypeScript source, which uses a parameter property.
- oxlint's `import/no-cycle` cannot follow `.tsrx` imports, so `tools/import-cycles.ts` (`pnpm cycles`) stays in the gate.
