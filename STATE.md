# Project State

- Last updated: 2026-12-22
- Latest reviewed commit: `f1439e0 test: add production buyer flow checks`
- Current phase: **H9–H10 complete; H9 feature freeze remains in effect.**
- Public demo: <https://dinara-andreeva.github.io/buyer-account/>
- Source repository: <https://github.com/dinara-andreeva/buyer-account>

## What is done

- Vue 3, TypeScript, Vite, and Zod static application with the fixed `/buyer-account/` base path.
- Canonical request `853933`, supplied payer details, all ten positions, and the derived evaluated total `131 786 ₽`.
- Explicit pending position 10 with unavailable supplier/pricing values and no zero-price interpretation.
- Separate processing and payment statuses, a four-step timeline, and three browser-only demo projections.
- Native `Демо-состояние` selector synchronized with `?state=received|matching|invoice_ready`.
- Invalid-query warning, canonical fallback, and URL normalization.
- Real base-aware download of the unchanged educational `invoice-demo.pdf`.
- Loading, empty, request failure/retry, malformed-data, and stale-success handling.
- Responsive single/two-column presentation, semantic item markup, keyboard operation, visible focus, and educational notices.
- Minimal CI and GitHub Pages workflows using the official Pages actions.
- Unit/component coverage and production-preview Playwright coverage, including phone/desktop screenshots.

## Verified evidence

| Check | Observed result |
| --- | --- |
| `npm run check` | Typecheck, 56 tests in 6 files, and production build passed. |
| `npm run test:e2e` | 10 Playwright tests passed against a freshly built production preview. |
| Invoice validation | HTTP success, `application/pdf`, non-empty `%PDF-` file, correct filename, and downloaded bytes equal to served bytes. |
| Responsive checks | No audited overflow/clipping at the tested phone and desktop viewports; earlier checks also covered 320/360/375/768/1024/1440 px. |
| Canonical asset integrity | JSON and PDF SHA-256 hashes match the supplied values in `AGENTS.md`. |
| Git hygiene | Working tree was clean at the start of this documentation task; Playwright output is gitignored. |

The user previously verified the three processing states on the public Pages site. A final clean-browser hosted smoke test of the latest release candidate has not yet been recorded.

## Current file tree

Generated `node_modules/`, `dist/`, and `test-results/` directories are local output and are not listed as source files.

```text
buyer-account/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── public/
│   ├── .nojekyll
│   ├── data/
│   │   └── order.json
│   └── materials/
│       └── invoice-demo.pdf
├── src/
│   ├── assets/
│   │   └── styles.css
│   ├── components/
│   │   ├── DemoStateSwitcher.vue
│   │   ├── InvoiceDownload.vue
│   │   ├── OrderHeader.vue
│   │   ├── OrderItemCard.vue
│   │   ├── OrderItems.vue
│   │   ├── OrderSummary.vue
│   │   ├── PayerDetails.vue
│   │   └── ProcessingTimeline.vue
│   ├── composables/
│   │   └── useOrder.ts
│   ├── lib/
│   │   ├── assets.ts
│   │   ├── demoStateUrl.ts
│   │   ├── money.ts
│   │   ├── orderRepository.ts
│   │   └── orderScenarios.ts
│   ├── schemas/
│   │   └── order.ts
│   ├── types/
│   │   └── order.ts
│   ├── App.vue
│   ├── env.d.ts
│   └── main.ts
├── tests/
│   ├── component/
│   │   ├── processingStates.test.ts
│   │   └── requestStates.test.ts
│   ├── e2e/
│   │   └── buyer-account.spec.ts
│   └── unit/
│       ├── demoStateUrl.test.ts
│       ├── order.test.ts
│       ├── orderRepository.test.ts
│       └── orderScenarios.test.ts
├── .env.example
├── .gitignore
├── .nvmrc
├── AGENTS.md
├── CONVENTIONS.md
├── README.md
├── SPEC.md
├── STATE.md
├── index.html
├── package-lock.json
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## Working conventions

- Keep the application static: no backend, router, store, database, authentication, or payment flow.
- Do not modify the canonical JSON/PDF or add demo query values for empty/error states.
- `orderRepository.ts` is the only fetch/validation boundary; `orderScenarios.ts` stays pure and immutable.
- Money remains integer kopecks until formatting; counts and totals are derived from items.
- State flows downward through typed props and upward through named events.
- Use native browser APIs, semantic HTML, existing CSS tokens, and the `/buyer-account/` asset helpers.
- Test empty/failure cases through mocks or request interception, never by changing supplied assets.
- Keep generated builds, screenshots, downloads, traces, and reports out of Git.
- The candidate reviews and performs Git commits, pushes, and deployment actions.

See [CONVENTIONS.md](CONVENTIONS.md) for the full rules and [SPEC.md](SPEC.md) for product behavior.

## What is next

1. **H10–H11 documentation:** update `README.md` with the current 56-test/10-E2E evidence, `npx playwright install chromium`, `npm run test:e2e`, architecture/status rationale, deployment steps, limitations, and AI-use disclosure.
2. **Candidate review and publication:** inspect the release candidate, then perform any required Git push and GitHub Pages deployment. Do not claim deployment before observing it.
3. **H11–H12 hosted verification:** in a clean browser, verify the latest public URL, all three states by keyboard and pointer, canonical data, PDF contents, phone/desktop layouts, console/network health, and logged-out repository access.
4. **Submission:** recheck both public links and submit the supplied form before the deadline.
5. **Feature freeze:** limit further changes to reproducible release defects and documentation corrections.

## Known limitations and notes

- The project is an educational static frontend with no deployed backend, persistence, authentication, or real payment processing.
- Position 10 remains pending and excluded from the current total and supplied invoice.
- npm currently reports five moderate audit findings; no dependency remediation has been undertaken during the feature freeze.
- Playwright runs locally against production preview and is not part of CI.
