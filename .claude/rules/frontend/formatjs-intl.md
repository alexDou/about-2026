---
paths: ["frontend/src/i18n/**"]
---
# FormatJS (`@formatjs/intl`): messages

- Message files in `src/i18n/` are FormatJS AST JSON. The bundle has no ICU parser: `rspack.config.ts` aliases `@formatjs/icu-messageformat-parser` to its `no-parser.js`. There is no build step.
- To add or edit a message, write it as an ICU string in a scratch file `{ "id": "…" }` outside the repo, run `pnpm dlx @formatjs/cli compile <file> --format simple --ast`, and paste the output into the area file.
- Tests check that every message formats. Test overrides (`intlWrapper`) take ICU strings.