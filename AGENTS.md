# AGENTS.md — buyer-account

Guidance for developers and AI coding agents working in this repository.

## Product

Educational prototype of a fictional supplier's buyer account («ДемоСнаб»): a single
Russian-language page for request №853933. The buyer sees the current processing stage and
next step, a stage timeline, payer details, a separate payment/invoice block, selection
progress («9 из 10 позиций»), the provisional total, all 10 positions, and a download link
for the educational invoice. All data is fictional and not for real payments.

## Architecture

Static Vue 3 + TypeScript frontend built with Vite, deployed to GitHub Pages with base path
`/buyer-account/` (fixed in `vite.config.ts`; used in dev, preview, e2e, and production).
There is no backend, router, or store: the browser fetches immutable
`public/data/order.json` and `public/materials/invoice-demo.pdf` directly. Do not add a
server, database, auth, or payment flow without a concrete requirement.

- `src/lib/orderRepository.ts` — the only module that fetches and validates `order.json` (Zod schemas in `src/schemas/order.ts`, types inferred in `src/types/order.ts`).
- `src/composables/useOrder.ts` — loading/error/success state, retry, selected demo state.
- `src/lib/orderScenarios.ts` — pure, immutable projections of the three demo states plus status metadata; never mutates the canonical source.
- `src/lib/money.ts` — integer-kopeck arithmetic and RUB formatting; `src/lib/assets.ts` — base-aware asset URLs (never root-absolute `/data/...` or `/materials/...`).
- `src/App.vue` + `src/components/` — presentational; props down, events up; components never fetch.

## Commands

Node.js 24 / npm 11 (`.nvmrc`, `engines`); install with `npm ci`.

```bash
npm run dev        # dev server at /buyer-account/
npm run build      # production build to dist/
npm run preview    # production preview
npm run typecheck  # vue-tsc --noEmit
npm test           # vitest run (unit + component)
npm run test:e2e   # Playwright against a fresh production preview
npm run check      # typecheck + tests + build
```

There is no linter or formatter configured; follow existing style (strict TS,
`<script setup lang="ts">`, explicit types, no `any`). No environment variables or secrets
are needed; `.env.example` contains only comments.

## Data and business invariants (verified against the shipped assets)

- Request №853933; source `paymentStatus` is `unpaid`; invoice number `DEMO-853933`.
- Exactly 10 positions: 9 `matched`, 1 `pending` (position 10, `Тройник DN160/110 45°`, 4 шт.).
- All money is integer kopecks; the evaluated total is exactly `13178600` (131 786 ₽),
  derived from the nine matched line totals and validated against `totalKopecks`.
- A pending item has null supplier/SKU/price/total/ETA and must never render as `0 ₽` or
  look free; the total is provisional and excludes position 10.
- The shipped `invoice-demo.pdf` covers only the nine evaluated positions; never edit or
  regenerate `order.json` / `invoice-demo.pdf`.
- Processing (`received → matching → invoice_ready → completed`) and payment
  (`not_issued` / `unpaid`) states are separate; `completed` exists only as a future
  timeline step. No payment button or paid state.

## Demo states

A `Демо-состояние` control switches immutable browser projections via `?state=received|
matching|invoice_ready` (default `invoice_ready`; URL helpers in `src/lib/demoStateUrl.ts`,
projections in `src/lib/orderScenarios.ts`). Unknown values fall back to the default with a
non-blocking warning and a normalized URL. These are demo views, not order mutations.

## UI expectations

Semantic HTML (`lang="ru"`, one `h1`, named sections, timeline `<ol>` with
`aria-current="step"`); native download anchor, buttons, and select controls; visible
`:focus-visible` and full keyboard access; responsive without horizontal scroll at
phone–desktop widths. Required request states: loading (`aria-busy`, no false totals),
success, empty items, pending items, fetch error with `Повторить`, malformed data, invalid
query, and invoice available/unavailable with explanations instead of dead links.

## Testing

Existing tests: unit (`tests/unit/`) for money, repository validation, scenario projections,
and demo-state URL parsing; component (`tests/component/`) for request and processing
states; e2e (`tests/e2e/buyer-account.spec.ts`) runs Playwright against a production
preview build. Run `npm run check` before committing, and `npm run test:e2e` (after
`npx playwright install chromium`) for UI-affecting changes. Add tests in the matching
layer when changing money math, projections, validation, or UI states; e2e changes require
a real preview run, not only dev mode.

## CI and deployment

- `CI` (`.github/workflows/ci.yml`): push to `main`, PRs, manual; `contents: read`;
  Node 24, `npm ci`, `npm run check`.
- `Deploy to GitHub Pages` (`deploy.yml`): push to `main` or manual; same checks, then
  official Pages actions upload `dist/`; deploy job only gets `pages: write` /
  `id-token: write`; `pages` concurrency group. Pages source is GitHub Actions; no manual
  secrets; `dist/` is never committed.

See README.md (Russian) for architecture rationale, verification checklist, and
limitations — reference it rather than duplicating.

## Hygiene

Never commit secrets, `.env` files, personal notes, `node_modules`, `dist/`, test output,
or logs. Keep `public/data/order.json` and `public/materials/invoice-demo.pdf` byte-identical.

## Definition of done for changes

`npm run check` passes; behavior verified in the affected viewports/states (and e2e where
relevant); invariants above still hold; canonical assets unchanged; and you report honestly
which checks you actually ran and their results.
