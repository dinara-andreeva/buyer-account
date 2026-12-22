# Product and Technical Specification

## Purpose

`buyer-account` is a Russian-language educational buyer-account prototype for a trading company. It lets a reviewer inspect one request, understand processing and payment independently, compare requested and supplier products, see the provisional evaluated total, and download the supplied educational invoice.

Public demo: <https://dinara-andreeva.github.io/buyer-account/>

All requisites and documents are fictional educational materials and are not intended for real payments.

## Scope and architecture

The product is a static Vue 3 + TypeScript + Vite application. Zod validates the static order at runtime. There is no deployed backend, API, database, authentication, persistence, payment processing, Vue Router, or Pinia. Node.js 24 and npm 11 are development/build/test tools only.

Runtime flow:

```text
/buyer-account/
→ built Vue application
→ fetch /buyer-account/data/order.json
→ HTTP check and Zod validation
→ immutable selected-state projection
→ buyer page
```

The Vite base path is always `/buyer-account/`. JSON and invoice URLs must be derived from `import.meta.env.BASE_URL` through the existing asset helpers.

## Canonical order

The default view must preserve and display:

- Request number `853933`.
- Payer `ООО Учебный покупатель`.
- INN `0000000000` and KPP `000000000`.
- Address `Учебный адрес, дом 0` and email `buyer@example.com`.
- Ten total positions, nine matched positions, and one pending position.
- Evaluated total `131 786 ₽`, derived from nine matched `lineTotalKopecks` values and equal to `13178600` kopecks.

Position 10 is `Тройник DN160/110 45°`, quantity `4 шт.`. Its supplier, SKU, prices, line total, and ETA are unavailable. It displays `Ожидает подбора` and em dashes, never `0 ₽`, and is excluded from the evaluated total.

The supplied files remain unchanged:

- `public/data/order.json`
- `public/materials/invoice-demo.pdf`

## Buyer-page information order

1. Educational-prototype notice and request number.
2. Current processing status, processing explanation, next step, and buyer action.
3. Completed/current/upcoming processing timeline.
4. Buyer/payer details and fictional-requisites notice.
5. Separate payment status and invoice action or explanation.
6. Selection progress and provisional evaluated total.
7. Explanation that the total covers evaluated positions only and may change.
8. One ordered list containing all ten positions.
9. Separated demo-state control.

Each position shows the original item under `Вы запросили`, the proposal under `Предложенный товар`, and the supplied quantity/unit, SKU, unit price, line total, and ETA where available. The same semantic list and data are used at every viewport.

## Processing and payment model

Processing moves conceptually forward through:

```text
received → matching → invoice_ready → completed
```

| State | Russian label | Buyer meaning |
| --- | --- | --- |
| `received` | `Заявка получена` | The request is registered; supplier selection comes next. |
| `matching` | `Подбираем товары` | Matched and pending positions are visible while the remainder is resolved. |
| `invoice_ready` | `Счёт по подобранным позициям готов` | The supplied invoice for evaluated positions is available; remaining selection may change the offer. |
| `completed` | `Обработка завершена` | Future timeline step after selection and any required offer/invoice update. |

`completed` is not a demo-selector option and must not be demonstrated by inventing supplier data for position 10.

Payment is independent of processing:

- `not_issued` → `Счёт ещё не выставлен`.
- `unpaid` → `Счёт не оплачен`.

No paid state, payment button, or payment integration is part of the prototype.

## Demo states and URLs

The native control is labeled `Демо-состояние` and has exactly three options:

| Query value | Order projection | Invoice/payment |
| --- | --- | --- |
| `received` | All ten original positions pending; no supplier/pricing data or evaluated positions | Invoice unavailable; `not_issued` |
| `matching` | Canonical nine matched/one pending selection as an earlier snapshot | Invoice unavailable; `not_issued` |
| `invoice_ready` | Canonical default with exact total and supplied invoice | Invoice available; `unpaid` |

Directly opening each URL renders the corresponding state. Selector changes use native URL/history APIs and preserve unrelated URL parts. A missing `state` uses `invoice_ready` without warning. An invalid value falls back to `invoice_ready`, shows a concise non-blocking warning, and normalizes the URL.

Projections derive counts/totals from their own items and never mutate the fetched source object.

## Request states

| State | Required behavior |
| --- | --- |
| Loading | Expose `aria-busy`, show a concise status, and render no false zero total or stale success. |
| Canonical success | Render the complete canonical buyer flow and working invoice. |
| Empty items | Show `В заявке пока нет позиций`; suppress processing, total, invoice/payment, items, and demo claims. |
| Request/network failure | Show a friendly `role="alert"` message and a native keyboard-accessible `Повторить` button. |
| Malformed data | Show a safe data-format message without raw Zod errors, field paths, or stack traces. |
| Retry success | Clear the old error/loading state and render the newly fetched valid order. |
| Pending position | Show unavailable values clearly and explain exclusion from the total. |
| Invoice unavailable | Explain the current stage and render no active broken link. |
| Invalid demo query | Warn, use the canonical default, and normalize the URL. |

`orderRepository.ts` remains the only fetch/validation boundary. Network/HTTP failures remain request errors; JSON/schema failures are classified as `OrderDataError`. Every load clears the previous source before starting so stale success cannot be presented as current.

Empty and failure states are exercised through test mocks/interception only. They do not receive public demo query values.

## Invoice

- Invoice number: `DEMO-853933`.
- Suggested download filename: `invoice-demo.pdf`.
- The supplied PDF covers the nine matched positions and excludes position 10.
- `invoice_ready` renders a real same-origin `<a download>` link using the Pages-aware URL.
- Earlier states render explanatory unavailable text only.
- The educational/not-for-payment notice remains beside the action.
- Verification must validate the response and downloaded bytes, including non-zero size and `%PDF-` signature, rather than only clicking.

## Accessibility and responsive behavior

- Russian document language, one logical `h1`, ordered headings, named sections, and semantic lists/articles/description lists.
- Native controls, logical tab order, visible `:focus-visible`, and at least 44×44 CSS-pixel control targets where applicable.
- Timeline uses an `<ol>`, textual step states, and one `aria-current="step"`.
- Async loading exposes `aria-busy`; concise updates use appropriate live/status semantics; errors use `role="alert"`.
- Statuses use text in addition to color, with WCAG AA contrast.
- Long Cyrillic names, SKUs, `×`, `°`, amounts, and ETAs remain readable without page-level horizontal overflow.
- Base layout is one column; from 768 px, item/details grids use two `minmax(0, 1fr)` columns and the timeline uses four.
- No external runtime fonts/CDNs, decorative hero, gradients, animations, dark mode, or marketing navigation.

## Verification contract

Local quality gate:

```bash
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs strict typecheck, Vitest unit/component tests, and the production build. Playwright builds `dist/`, starts `npm run preview -- --host 127.0.0.1 --port 4173`, and tests `http://127.0.0.1:4173/buyer-account/`.

Browser coverage includes canonical data, all demo states, invalid query recovery, actual PDF download, request failure/retry, malformed/empty responses, keyboard/focus, responsive layout, screenshots, and unexpected console/network failures. Deliberately intercepted failures are distinguished from application failures.

Final acceptance also requires a clean-browser smoke test of the latest public Pages deployment and logged-out access to the public repository. Only observed results may be recorded as verified.

## Explicit limitations

This is a static educational prototype. It does not provide real order mutation, server-side processing, persistence, authentication, payment, production security, or a final ten-position offer. The evaluated amount may change if position 10 is later supplied and evaluated.
