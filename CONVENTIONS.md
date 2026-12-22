# Engineering Conventions

These conventions apply to the current small static prototype. Follow the surrounding code and keep changes understandable enough to explain in an interview.

## Locked stack and scope

- Use Vue 3 `<script setup lang="ts">`, strict TypeScript, Vite, native CSS, native `fetch`, and native URL/history APIs.
- Use Zod for runtime source validation and Vitest/Vue Test Utils for unit/component tests.
- Use Playwright only for local production-preview browser verification; it is not currently part of CI.
- Node.js 24 and npm 11 are toolchain requirements, not a deployed server.
- Do not add a backend, API, database, router, store, authentication, payment flow, CSS framework, PWA, or unrelated dependency.
- Dependency, script, base-path, workflow-permission, and canonical-asset changes require explicit approval.

## Project paths and assets

- Keep the repository name and Vite base path `/buyer-account/` in development, production preview, E2E tests, and GitHub Pages.
- Build asset URLs through `src/lib/assets.ts` and `import.meta.env.BASE_URL`.
- Do not use root-absolute `/data/...` or `/materials/...` URLs that escape the project site.
- Preserve `public/data/order.json` and `public/materials/invoice-demo.pdf` byte-for-byte.
- Do not format canonical assets. Exclude generated output from Git: `node_modules/`, `dist/`, `coverage/`, `playwright-report/`, and `test-results/`.
- No runtime secrets or environment variables are required; `.env.example` remains comments only.

## State ownership and component design

- `useOrder.ts` owns source loading, loading/error state, retry, selected demo state, and query warning state.
- `orderRepository.ts` is the only module that fetches and validates `order.json`.
- `orderScenarios.ts` contains pure immutable projections and processing/payment metadata.
- `App.vue` composes the utility bar, application header, request heading, overview, main grid, and footer, and passes typed data downward.
- Presentational components receive props and emit named events; they do not fetch independently. `OrderItems.vue` owns only its local selected filter and polite result announcement.
- Follow **props down, events up**. Do not mutate props or the fetched canonical object.
- Prefer focused existing components over a monolithic `App.vue` or one-line abstraction layers.
- Keep calculations, validation, scenario derivation, and URL parsing out of templates.

## Data and money invariants

- Treat fetched JSON as `unknown` until Zod validation succeeds.
- Use strict TypeScript and inferred schema types; avoid `any`, unnecessary suppression comments, and unsafe type assertions.
- Use `null` for unavailable source values; never coerce unavailable values to zero.
- Keep money in integer kopecks and format RUB only at the presentation boundary with `Intl.NumberFormat('ru-RU', ...)`.
- Derive evaluated totals from matched `lineTotalKopecks`, matched counts from items, and total counts from the item array.
- Validate canonical metadata and line arithmetic at the repository/schema boundary.
- A matched item has supplier name, SKU, unit price, line total, and ETA. A pending item has null proposal/pricing/ETA fields.
- Position 10 remains excluded from the evaluated total and supplied invoice.
- Do not infer VAT, discounts, shipping charges, a paid status, or a final ten-position total.

## Demo states and URLs

- Preserve exactly `received`, `matching`, and `invoice_ready`; `completed` is a timeline step only.
- A missing query value defaults to `invoice_ready`; invalid values warn and normalize to that default.
- Preserve unrelated query parameters and the hash during normalization.
- Use query parameters rather than path routes so GitHub Pages needs no SPA rewrite.
- Empty/error/malformed states are test fixtures only, not new public demo values.
- Demo projections create new objects/arrays and leave the source untouched.

## Errors and request states

- Clear the previous source before every load so stale success cannot appear during loading or after failure.
- Keep network/HTTP failures distinct from malformed response data.
- Convert JSON parsing and schema/invariant failures to `OrderDataError` at the repository boundary.
- Show concise Russian buyer-safe messages; never expose raw Zod output, stack traces, or internal field paths.
- Use native `button type="button"` for `Повторить`; a successful retry must render the newly loaded order.
- Loading exposes `aria-busy` and never renders a false zero total.
- Empty items show `В заявке пока нет позиций` and suppress misleading summary/invoice sections.
- Invoice-unavailable states use explanatory text rather than a dead link.

## UI and accessibility

- Keep the labelled demo selector in the visually separate top utility bar. Application navigation links only to existing `#overview`, `#positions`, and `#payer` sections.
- Use semantic `header`, `nav`, `main`, named `section`, `aside`, and `footer`, one `h1`, and ordered headings.
- Render one semantic ordered item list at every viewport; do not duplicate desktop/mobile markup or data.
- Use labeled `dl` values inside item articles and keep `Вы запросили` next to `Предложенный товар`.
- Preserve textual timeline states, `aria-current="step"`, live/status regions, `role="alert"`, and educational `role="note"` notices.
- Use native anchors for downloads and native controls for retry/demo selection.
- Maintain logical keyboard order, visible `:focus-visible`, WCAG AA contrast, and 44px control targets where applicable.
- Use the CSS custom properties for cool-neutral/off-white surfaces, deep navy, teal, green, amber, spacing, 12–18px radii, borders, and subtle shadows. Do not introduce gradients or external font assets.
- Start with one column and `minmax(0, 1fr)` tracks. Use four timeline columns from 768px, overview/main grids and aligned item rows from 1024px, and optional two-column request/proposal names from 1280px. Never use a horizontally scrolling table.
- Item articles use dividers rather than nested cards. Keep requested and proposed names adjacent, numeric fields labelled on mobile, and unavailable pending values as em dashes with explicit total exclusion and unknown ETA.
- Use `min-width: 0` and intentional wrapping for long content. Apply no-wrap only to short monetary values and use tabular numerals for quantities/prices/totals.
- Keep body text at least 16px where practical and auxiliary text at least 12px. Native controls and navigation/download actions have at least 44px targets.
- Keep the restrained fictional `ДемоСнаб` B2B presentation: original inline SVG mark, no employer branding, decorative heroes, external assets, or unnecessary animation.

## Testing

- Add focused tests for behavior and invariants, not redundant permutations or implementation trivia.
- Unit tests cover canonical arithmetic/counts/total, schema rejection, projections, immutability, status metadata, URL helpers, and asset paths.
- Component tests mock `fetchOrder` at the repository boundary and cover buyer content plus loading/error/retry/empty/malformed states.
- Playwright tests use request interception for failure/empty/malformed fixtures and never modify supplied assets.
- E2E tests must run against a freshly built production preview, not only the development server.
- Validate downloaded files by reading their bytes and checking response metadata, filename, size, and PDF signature.
- Track unexpected page exceptions, error-level console messages, failed requests, and HTTP errors. Exclude only deliberate test interception.
- Save screenshots/traces/downloads under gitignored Playwright output directories.
- Do not skip tests, weaken assertions, disable checks, or hide failures to obtain a green result.
- Diagnose the owning layer before fixing a failure: source data, projection, Vue state, rendering, asset path, test expectation, browser setup, preview, CI, or Pages.

Required local verification for code changes:

```bash
npm run check
npm run test:e2e
```

First-time E2E browser setup:

```bash
npx playwright install chromium
```

## Git and documentation

- The candidate owns Git and performs `git add`, commit, push, and deployment actions after review.
- Make small accurate commits as work is verified; use `fix` only for an observed defect.
- Before committing, inspect `git status --short`, `git diff --check`, the complete diff, and explicitly staged paths.
- Never commit generated builds/reports/screenshots/downloads, secrets, environment files, or unrelated attachments.
- Keep `README.md`, `STATE.md`, `SPEC.md`, and this file aligned with actual behavior.
- Record only observed verification. Do not claim an unrun test, unobserved deployment, inaccessible download, or untested network as successful.
- During the H9 feature freeze, allow only documentation updates and fixes for reproducible release defects.
