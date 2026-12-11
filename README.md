# ATELIER

ATELIER is a responsive fashion storefront demonstration with an editorial,
minimal visual direction. It showcases a small, locally defined product
catalog, product discovery, a persistent shopping bag, and a front-end-only
checkout and order confirmation flow. It is a portfolio project, not a live
store.

**[Live Demo](https://atelier-ecommerce-liart.vercel.app/)**

## Features

- Responsive editorial homepage, collection, product details, and mobile
  navigation.
- Product search, category filters, sorting, and clear-filter behavior.
- Product sizing and quantity selection where catalog data supports them.
- Shared shopping bag with quantity controls, removal, validated
  `localStorage` persistence, and a responsive drawer.
- Client-side checkout form validation and illustrative shipping options.
- Demo order confirmation with an order summary; customer details are not
  persisted, and confirmation data is scoped to the current browser tab.
- Playwright end-to-end coverage for storefront, cart, checkout, and
  confirmation workflows.

## Technology

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- `next/image` for image rendering and optimization
- Playwright Test for browser-based end-to-end tests

## Project structure

```text
app/
  checkout/             Checkout and confirmation routes
  products/[slug]/      Dynamic product detail route
  collection-experience.tsx
  page.tsx              Homepage
components/
  cart-provider.tsx     Shared cart state, persistence, and drawer
  site-header.tsx       Shared responsive storefront navigation
lib/
  demo-order.ts         Demo order and shipping rules
  products.ts           Existing product catalog and formatting helpers
tests/
  storefront.spec.ts    Playwright end-to-end tests
```

## Getting started

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

```bash
npm run lint
npm run build
npm run test:e2e
```

The Playwright configuration starts the built application on
`http://127.0.0.1:4173` for E2E tests. Build the project before running the
suite. If the Playwright browser is not installed yet, install Chromium with:

```bash
npx playwright install chromium
```

On Windows, the equivalent npm commands can be run with `npm.cmd`.

## Screenshots

Screenshots are not included yet.

- Homepage — _Screenshot placeholder_
- Collection and mobile navigation — _Screenshot placeholder_
- Product detail — _Screenshot placeholder_
- Shopping bag — _Screenshot placeholder_
- Checkout — _Screenshot placeholder_
- Demo order confirmation — _Screenshot placeholder_

## Limitations

- Checkout and shipping rates are illustrative; there is no payment provider,
  backend, inventory service, or real order submission.
- The product catalog is a small static dataset in `lib/products.ts`.
- Product and editorial imagery is loaded from Unsplash and requires an
  internet connection.
- Cart contents persist in browser `localStorage`. Demo confirmation details
  are stored only in `sessionStorage` for the current browser tab and are not
  an order record.
