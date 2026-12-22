# CampusMart project checklist

Use this as the source-of-truth checklist for the application and GitHub setup. A checked item means it is implemented; a page that only displays demo or placeholder content is not a completed full-stack feature. The final report and presentation are prepared separately.

## Keep the implementation simple

- Implement the assignment's stated requirements with the smallest clear solution that works.
- Use the existing Next.js features, Prisma, local PostgreSQL, and straightforward Server Actions; do not add extra frameworks or architecture unless a requirement needs them.
- Do not build stretch goals such as Redis, real-time updates, internationalization, parallel routes, or full-text search.
- Keep any remaining application checks, performance work, and GitHub setup basic and explainable.

## Remaining work in a simple order

1. Improve mobile performance toward the assignment target; current local Lighthouse runs are below it.
2. Deploy only after an authorized hosting provider and production database are available.

## Current status

- [x] Next.js 16 App Router and TypeScript project scaffolded.
- [x] Public marketplace routes, sample catalogue, common layouts, and responsive starter styling created.
- [x] Coffee-brown theme with restrained mustard and green accents applied.
- [x] ESLint, TypeScript, production build, and basic HTTP smoke checks passed.
- [x] Prisma schema, initial migration SQL, PostgreSQL Docker Compose file, and demo seed script prepared.
- [x] Local PostgreSQL migration applied; verified 500 users, 50 vendors, 2,000 products, and 5,000 orders.
- [x] Public page and product API reads use the seeded PostgreSQL database; the public cache has a protected revalidation endpoint.
- [x] Password login/registration and role-gated buyer, vendor, and admin routes are implemented.
- [x] Buyers can reserve a product; inventory is decremented in a transaction and orders are visible only to their owner.
- [x] Approved vendors can create, edit, publish, and remove their own product listings.
- [x] Buyers can save products, review after completed orders, and view their own orders.
- [x] Vendors can approve or complete reservations for their own products; admins can approve pending shops.
- [x] Twenty-one focused unit tests cover redirects, product validation, image validation, and price formatting.
- [x] The buyer overview displays order and wishlist counts, recent activity, and useful next steps.
- [x] Vendors can upload and display product images; image type, file size, and per-product image count are validated.
- [x] An automated concurrency test proves only one buyer can reserve the final unit.
- [x] Core buyer/vendor flows and local image serving have been checked in the browser.
- [x] Basic keyboard, labels, focus visibility, contrast, semantic structure, and image alternatives have been reviewed.
- [x] An automated browser flow registers a buyer, browses a listing, reserves it, and opens the order.
- [x] Local EXPLAIN ANALYZE plans compare catalogue, order-history, search, OFFSET, and keyset queries.
- [x] The numbered web catalogue uses keyset cursors for all three sort options; browser tests cover next, previous, and stale cursors.
- [x] API and upload Route Handlers log structured status/duration events; slow Prisma queries log duration without SQL or parameters.
- [ ] Mobile Lighthouse targets are not yet met; production deployment still needs an authorized host and database.

## Milestone 1 — Foundation, routing, and layouts

### M1.1 Project setup

- [x] Next.js App Router, TypeScript, `src/` directory, and `@/*` import alias.
- [x] ESLint configured; TypeScript strict mode enabled.
- [x] Tailwind CSS is active for reset/layout utilities; shared page styles and theme tokens remain in global CSS.
- [x] `.env.local` and committed-template `.env.example` created.
- [x] `next.config.ts` created.
- [x] `next/font` used for the site font; local product artwork rendered with `next/image`.

### M1.2 Required routes

- [x] `/` home with categories and featured products.
- [x] `/products` catalogue: search, category filter, sort, price filter, and pagination.
- [x] `/products/[id]` product details and custom not-found page.
- [x] `/categories/[...path]` nested category browsing.
- [x] `/vendors` and `/vendors/[slug]` vendor directory and storefront.
- [x] `/help/[[...slug]]` help index and articles.
- [x] `/login` and `/register` forms with password hashing, signed sessions, and buyer/vendor role selection.
- [x] `/account`, `/account/orders`, `/account/orders/[orderId]`, and `/account/wishlist` route shells.
- [x] `/vendor/dashboard`, `/vendor/products`, `/vendor/products/new`, `/vendor/products/[id]/edit`, and `/vendor/orders` route shells.
- [x] `/admin`, `/admin/vendors`, and `/admin/reports` route shells.
- [x] Complete public product, stock, health, and protected `POST /api/revalidate` endpoints.

### M1.3 Route organization

- [x] Route groups used for market, auth, buyer, vendor, and admin sections.
- [x] Use a private `_components` folder for the product-page-only reviews component.

### M1.4 Layouts and templates

- [x] Root layout provides document structure, font, and metadata template.
- [x] Marketplace layout provides header, search, navigation, and footer.
- [x] Buyer, vendor, and admin sections have persistent sidebar layouts.
- [x] `template.tsx` remounts market pages for a navigation entrance animation.

### M1.5 Special files

- [x] Loading skeletons exist for the main marketplace and account/vendor/admin sections.
- [x] Segment error boundaries include a working retry button.
- [x] Global error boundary and root not-found page exist.
- [x] Product and order not-found pages exist.
- [x] Review each major segment for additional meaningful `loading.tsx`, `error.tsx`, and `not-found.tsx` requirements.

### M1.6 Navigation

- [x] Internal navigation uses `Link`.
- [x] Main navigation highlights the active route with `usePathname` and `aria-current`.
- [x] Search uses `useRouter` and `useSearchParams`, debounces changes, and replaces history rather than adding an entry per keystroke.
- [x] Add working filter and pagination controls to the catalogue.

## Milestone 2 — Data, rendering, and caching

### M2.1 PostgreSQL and ORM

- [x] Choose PostgreSQL (local service or Docker Compose) with Prisma ORM.
- [x] Add Prisma models and an initial PostgreSQL migration for the required data model.
- [x] Add a seed script for 50 vendors, 2,000 products, 500 users, and 5,000 orders.
- [x] Connect to local PostgreSQL, apply the migration, and verify seeded record counts.
- [x] Replace in-memory sample products with database-backed reads.

### M2.2 Rendering strategy matrix

- [x] `/help/[[...slug]]` uses `generateStaticParams` for the index and example articles; production build lists them as SSG.
- [x] `/` uses 60-second revalidation.
- [x] `/vendors/[slug]` uses 60-second revalidation and vendor paths generated from PostgreSQL.
- [x] `/products` and `/products/[id]` use cached database queries tagged for on-demand invalidation.
- [x] `/categories/[...path]` prebuilds category paths from PostgreSQL and links large categories to the paginated catalogue.
- [x] Newly added categories and vendors can render on their first request.
- [x] Make `/account/*`, `/vendor/*`, and `/admin/*` request-time rendered from the authenticated user's session and never shared from cache.
- [x] Product stock badge is a Client Component that polls without reloading the page.
- [x] Product reviews load asynchronously from PostgreSQL inside the existing Suspense boundary.

### M2.3 Server and Client boundaries

- [x] Search/navigation, stock badge, and error boundaries are small Client Components.
- [x] Keep interactive client code small; wishlist and reservation forms use Server Actions without extra client state.

### M2.4 Metadata and SEO

- [x] Product and vendor pages have generated metadata.
- [x] Category pages have generated titles.
- [x] `sitemap.ts` and `robots.ts` exist.
- [x] Product pages include Product JSON-LD.
- [x] Add Open Graph images for vendor and category pages; browser verification confirms generated image URLs.

### M2.5 Cache invalidation

- [x] Invalidate catalogue and affected product data after product create, edit, and removal.
- [x] Publishing a draft triggers immediate on-demand revalidation.

## Milestone 3 — Full-stack features and security

### M3.1 Authentication

- [x] Implement registration and login with server-side password hashing.
- [x] Store sessions in secure, HTTP-only, same-site cookies.
- [x] Support buyer, vendor, and admin roles.
- [x] Add basic login rate limiting.

### M3.2 Two-level protection

- [x] Add `proxy.ts` protection for `/account`, `/vendor`, and `/admin`, redirecting to login with a `next` path.
- [x] Validate `next` as a relative internal path before redirecting after login.
- [x] Check authentication and role again in each protected route-group Server Component layout.
- [x] Check data ownership on private buyer order records.
- [x] Check ownership on private vendor records.
- [x] Verify a buyer cannot access another buyer's order by guessing its URL.

### M3.3 Server Actions

- [x] Add server-side validation and useful errors for register/login.
- [x] Add validated create, edit, and remove-listing product actions with vendor ownership checks.
- [x] Add wishlist action.
- [x] Add review action restricted to buyers with a completed order for the product.
- [x] Add vendor order-status update action scoped to the vendor's products.
- [x] Let admins approve pending vendor accounts.

### M3.4 Concurrency-safe reservations

- [x] Decrement stock atomically with a conditional database update inside a transaction.
- [x] Return a clear conflict when stock is no longer available.
- [x] Add an automated concurrent-reservation test/script proving only one buyer gets the final unit.

### M3.5 Redirects and rewrites

- [x] Permanent redirect `/shop/:id` → `/products/:id`.
- [x] Permanent redirect `/old-help/:path*` → `/help/:path*`.
- [x] Rewrite `/s/:slug` → `/vendors/:slug`.

### M3.6 Image uploads

- [x] Allow up to five vendor images per product.
- [x] Validate uploaded image type and size.
- [x] Store uploads in a local uploads directory excluded from Git.
- [x] Configure `next/image` for uploaded image sources and prioritize the main product-detail image.

## Milestone 4 — Performance, optimization, and delivery

### M4.1 Database performance

- [x] Run `npm run db:explain` for five local query plans; the latest sample search took about 30 ms, deep OFFSET about 35 ms, and the matching title/id keyset page about 3 ms. These are local measurements, not deployment benchmarks.
- [ ] Identify three repeatably slow query candidates; this seeded run showed only two candidates over 10 ms, and timings varied between runs.
- [x] Review existing indexes: buyer history uses its buyer/created-at index and keyset pagination uses the product primary-key index; no extra index is justified by this small seeded dataset.
- [ ] Fix and measure an N+1 query. Review found no per-row Prisma query loop, so do not add an artificial N+1 just to benchmark it.
- [x] Configure the PostgreSQL adapter pool with a five-connection per-process maximum; serverless deployments still need a provider-managed pooler or an appropriately sized shared pool.
- [x] Convert numbered web catalogue navigation to keyset cursors for name and price sorting; browser tests verify moving forward/back and stale-cursor fallback.

### M4.2 Front-end performance

- [x] Run mobile Lighthouse on home, product, and catalogue pages.
- [ ] Target Performance 85+, SEO 95+, Accessibility 90+, LCP under 2.5s, and CLS under 0.1. Latest local scores: home 65/100, catalogue 71/100, product 71/100 Performance; SEO 100 on all three; Accessibility 100/98/100; LCP 2.5/2.8/2.6s; CLS 0 on all three. Results varied between runs.
- [x] Split workspace navigation from the marketplace client module and remove the unused Geist Mono font; current app navigation chunks total about 22.5 KiB raw, excluding shared framework chunks.
- [ ] Finish bundle attribution and achieve the performance/LCP targets; local mobile runs show high, noisy main-thread blocking.
- [x] Record Lighthouse results and local chunk sizes; a controlled before/after comparison remains outstanding.

### M4.3 Deployment

- [ ] Deploy the app and production database.
- [ ] Document the public URL and production environment-variable names without secrets.
- [ ] Confirm ISR and on-demand revalidation work in production.

### M4.4 Monitoring

- [ ] Add structured duration logs for all server requests. API/upload Route Handlers now emit method, route template, status, and handler duration; page and Server Action timing is not instrumented.
- [x] Make `/api/health` perform a real database ping.
- [x] Log Prisma query durations above 100 ms without SQL text or parameters.

## Non-functional requirements and tests

- [x] Use parameterized Prisma queries and keep secrets out of client bundles.
- [x] Use Server Actions for CSRF-safe mutations and validate inputs server-side.
- [x] Ensure protected resources have server-side role and ownership checks.
- [x] Review keyboard accessibility, labels, focus visibility, contrast, semantic HTML, and image alt text.
- [x] Make the starter layouts responsive.
- [x] Add at least 10 meaningful tests, including validation and price logic.
- [x] Add one Playwright flow covering registration, browsing, reservation, and order view.
- [x] Run ESLint, type-check, unit tests, and build successfully for the current implementation.

## GitHub setup

- [x] Create and publish the public [`blackwatermelon0000/campusmart`](https://github.com/blackwatermelon0000/campusmart) repository.
- [x] Verify setup, environment, seed, and test instructions are included, while local environment files and uploads stay excluded.
