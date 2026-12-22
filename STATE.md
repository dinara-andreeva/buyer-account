# Project State

- Last updated: 2026-12-22
- Latest reviewed commit: `b9ad81f docs: add project state specification and conventions`
- Current phase: **portal redesign implemented and verified locally; awaiting candidate Git review and publication.**
- Public demo: <https://dinara-andreeva.github.io/buyer-account/>
- Source repository: <https://github.com/dinara-andreeva/buyer-account>

## Implemented state

- Static Vue 3, TypeScript, Vite, and Zod application with the fixed `/buyer-account/` base path and unchanged canonical JSON/PDF.
- Fictional `ДемоСнаб` header with an original inline SVG mark, working section anchors, compact prototype utility bar, and top demo-state selector.
- Request heading, wide-screen processing/summary overview, dark navy total/invoice panel, positions/requisites main grid, and small footer.
- Responsive ordered position list with aligned desktop values, labelled mobile fields, adjacent request/proposal names, supplier SKUs, shipping estimates, and tabular numerals.
- Pending position 10 explicitly has no supplier offer, unknown shipping, em-dash prices, and `Не включена в сумму`; it never appears free or matched.
- Three existing URL-synchronized demo projections, invalid-query recovery, separate processing/payment states, and real invoice download.
- In `invoice_ready`, the invoice milestone is available while matching remains the current timeline step because position 10 is pending.
- Position filters with derived counts, `aria-pressed`, keyboard operation, polite announcements, a genuine empty result, and reset.
- Existing loading, empty, request failure/retry, malformed-data, and stale-success handling retained.

## Important changed files

- `src/App.vue` and `src/components/AppHeader.vue`: portal shell, utility/header/main/footer composition, and navigation.
- `src/components/{OrderHeader,ProcessingTimeline,OrderSummary,InvoiceDownload,PayerDetails,DemoStateSwitcher}.vue`: redesigned request, overview, summary, invoice, and requisites presentation.
- `src/components/{OrderItems,OrderItemCard}.vue`: compact responsive list, pending presentation, and filters.
- `src/assets/styles.css`: visual tokens, desktop/mobile grids, focus, touch targets, typography, and reduced-motion behavior.
- `src/lib/orderScenarios.ts`: buyer-facing canonical processing note and correct pending-aware timeline.
- `tests/component/processingStates.test.ts`, `tests/unit/orderScenarios.test.ts`, and `tests/e2e/buyer-account.spec.ts`: updated semantic assertions plus filter, anchor, keyboard, responsive, text-size, and control-size coverage.
- `README.md`, `SPEC.md`, and `CONVENTIONS.md`: aligned with implemented behavior.

## Observed verification

| Check | Observed result |
| --- | --- |
| `npm run check` | Passed strict Vue/TypeScript checking, 57 tests in 6 files, and the Vite production build. |
| `npm run test:e2e` | 13 Playwright tests passed against a freshly built production preview. |
| Local invoice | Keyboard download returned the correct filename and non-empty `application/pdf`; downloaded bytes had `%PDF-` signature and equalled served bytes. |
| States and interactions | All three direct URLs, selector changes, invalid-query normalization, filters, empty reset, anchors, keyboard controls, failure/retry, malformed data, and empty source passed. |
| Responsive browser checks | 375, 768, 1024, and 1440px passed overflow/clipping checks; visible audited text was at least 12px and audited controls at least 44px high. |
| Browser health | No unexpected console errors, page exceptions, failed requests, or HTTP errors in the E2E suite. |
| Existing public deployment | Direct HTTPS URLs for all three states returned HTTP 200 with the correct selected state and invoice-link counts `0/0/1`; the public PDF returned HTTP 200, `application/pdf`, 79,481 bytes, and `%PDF-`; no browser console/HTTP problems were observed. |
| Canonical asset SHA-256 | JSON `27a308b4da25dedc0afa65cfea34a045e366370de5eaec74de57817d4b38862a`; PDF `2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd`. |

## Remaining publication steps

1. The candidate reviews and stages the explicit changed paths, then commits and pushes them. No Git commit, push, or deployment was performed by Kimi.
2. Publish the redesigned build through the existing GitHub Actions/Pages workflow and rerun the hosted smoke test on that deployment. The hosted result above describes the existing deployment, not proof that this local redesign is live.
3. Keep generated `dist/`, Playwright screenshots, traces, downloads, and `test-results/` out of Git.

No known local functional defects remain. The static educational prototype still has no backend, persistence, authentication, real payment, or final price for position 10.
