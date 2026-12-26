# Code organization

A chunk is a component, page, hook or service folder. When a file or folder does two jobs, split it.

## Colocation

**Everything that belongs to one chunk lives inside that chunk**: its private hooks, helpers, types, styles, constants, sub-components and tests.

- Code moves up to the nearest shared level when a second chunk needs it, not before, and back down when one consumer is left. Two kinds live in their shared level from the first consumer: domain-agnostic hooks (`hooks/`) and ui components (`components/ui/` is a library).
- **Domain code stays in its domain**, however many chunks use it: a hook, type, constant or helper with one domain's concepts lives in `components/domain/<area>/` (`ApiStatus` owns `useApiHealth` and `TApiHealth`). The global `hooks/` and `utils/` hold domain-agnostic or app-wide code only (`useRoute` counts: navigation is site-wide).
- `index.ts` is a chunk's public interface. Import another chunk only through it.
- UI text lives in `i18n/`, one file per page or area, read by id through `useIntl()`.

## Dependencies

- Pages import components, never the other way. `domain/` may import `shared/` and `ui/`, `shared/` may import `ui/`, `ui/` imports neither.
- A component declares the types of its own props, and the page passes data that matches structurally: no type is shared between a page and a component. Constants a component compares against (its kinds) live in its `config.ts`.
- `ui/` takes plain text: no data fetching, no i18n, no app state (`useIntl`, `useRoute`); domain-agnostic hooks are fine. A component that uses a service-backed hook is `domain/`. One of no single domain that formats messages or reads app state is `shared/`.

## Naming

- Chunk folders and the folders in them are kebab-case, named after their main file: `api-status/` holds `ApiStatus.tsrx`, `use-api-health/` holds `useApiHealth.ts`. A page folder drops `Page`: `pages/what-i-do/` holds `WhatIDoPage.tsrx`.
- Other files are single lowercase words (`types.ts`, `config.ts`, `styles.module.css`) or kebab-case.
- `i18n/` is kebab-case throughout, components included (`intl-provider.tsrx`). Messages are in `en/<area>.json`, gathered by `en/messages.ts`; the `intlWrapper` test helper is in `_specs_/testing.ts`.

## Frontend layout (`frontend/src/`)

```
app/                          root component
pages/<page>/                 route-level screens
components/ui/<name>/         presentational component library
components/shared/<name>/     app-wide components of no single domain
components/domain/<area>/     feature components, one folder per component or per area (about/)
hooks/<use-x>/                domain-agnostic or app-wide hooks
services/<area>/              API clients, no UI
utils/                        domain-agnostic or app-wide pure helpers
types/                        types used app-wide
i18n/                         FormatJS setup and the message files (ADR 0003)
styles/                       global CSS: tokens, fonts/ (every font file and the one OFL.txt)
public/                       files served from the site root; sibling of src/
```

A component folder, optional parts in brackets:

```
components/domain/project-card/
  ProjectCard.tsrx            the component
  index.ts                    public exports
  types.ts                    its props and private types, never inline in the .tsrx
  _specs_/                    its unit tests
  [styles.module.css]         when it styles anything of its own; never shared between components
  [config.ts]                 its constants
  [utils.ts | utils/]         its private helpers
  [media/]                    its images, icons, video
  [hooks/use-x/]              its own hooks: useX.ts, index.ts, [types.ts]
  [<sub>/]                    sub-components only it renders, same shape; no components/ folder in between
```

- A page folder holds the page only: the same files, plus what the page passes down as props (`content/`, `media/`). Everything it renders is a component, named for what it does (`AboutStatusBadges`, not `AvailabilityBadges`).
- A domain hook takes its types from the domain's `types.ts`.

## Tests

- Unit tests: the chunk's `_specs_/<Name>.test.ts` (`.test.tsx` only when the test itself needs JSX), in `frontend/tools/` too. E2E: `frontend/e2e/{features,steps,support}/`.
- Python tests mirror `src/app/`: `app/contact/mailer.py` → `tests/contact/test_mailer.py`.

## API, Agent and Python backend (`backend-ts/src/app/`, `agent/src/app/`, `backend/src/app/`)

- The same colocation rule: one module or package per feature area, shared modules only from the second area on.
- `backend-ts/src/entry.ts` is the Worker's entry, outside `app/` (`backend/src/entry.py` in the Python one). An area folder in `backend-ts/` holds `handlers.ts`, `schema.ts`, `config.ts`, `types.ts`, its other modules, `index.ts` and `_specs_/`. In the Agent, `main.py` is the HTTP interface and `agent.py` the Agent.
- `infra/google/` is the production project on Google Cloud, in Terraform; one file per concern, its tests in `tests/`.
- The projects share no code: they run on different platforms and meet only over HTTP.
