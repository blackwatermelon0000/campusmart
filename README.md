# CampusMart

CampusMart is a beginner-friendly Next.js App Router project for the AWT semester assignment. It uses straightforward server actions and database queries so the core features are practical to explain in a viva.

See [PROJECT_CHECKLIST.md](./PROJECT_CHECKLIST.md) for assignment requirements, current progress, and remaining work by milestone.

## Run locally

Requirements: Node.js 20.19 or newer, npm, and a local PostgreSQL database. Docker Desktop is optional if PostgreSQL is already installed.

```powershell
Copy-Item .env.example .env
Copy-Item .env.example .env.local
# Edit both files and replace the local placeholder values before continuing.
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If using the included Docker setup, set `POSTGRES_PASSWORD` in `.env` and start its database with `npm run db:up`. If PostgreSQL is already running locally, create a dedicated `campusmart_awt` database and user, then set the matching `DATABASE_URL` in `.env` and `.env.local`. Do not reuse or seed another project's database.

The local demo seed creates 500 users, 50 vendors, 2,000 products, and 5,000 orders. It clears and replaces these tables, so run it only against a local development database. The seeded accounts use the password set in `SEED_DEMO_PASSWORD`. Set private random values for `REVALIDATION_SECRET` and `SESSION_SECRET` before using cache revalidation and authentication.

Generate a session secret locally with `node -p "require('node:crypto').randomBytes(32).toString('base64url')"` and put the result in `.env.local` as `SESSION_SECRET`. Keep it private and do not commit it.

Useful commands:

```powershell
npm run lint
npm test
npm run test:concurrency
npm run test:e2e
npm run typecheck
npm run build
npm run db:explain
npm run perf:lighthouse -- http://localhost:3001/
npm run db:studio
npm run db:down
```

`npm run db:explain` runs read-only local `EXPLAIN ANALYZE` checks for catalogue, search, order-history, OFFSET, and keyset queries. Results vary by machine and database cache. The PostgreSQL adapter allows up to five connections per app process; serverless hosting may require the provider's shared connection pooler.

API and upload Route Handlers write one-line JSON logs with route, method, response status, and handler duration. Prisma logs only durations for queries over 100 ms; it does not log query text or parameters. Server-rendered page and Server Action timings are not currently instrumented.

For Lighthouse, first build and run the production server on port 3001. In PowerShell, set `CHROME_PATH` to Playwright's installed Chromium with `$env:CHROME_PATH = (node -e "console.log(require('@playwright/test').chromium.executablePath())")`, then run:

```powershell
npm run perf:lighthouse -- http://localhost:3001/ --form-factor=mobile --only-categories=performance,seo,accessibility
npm run perf:lighthouse -- http://localhost:3001/products --form-factor=mobile --only-categories=performance,seo,accessibility
npm run perf:lighthouse -- http://localhost:3001/products/product-1990 --form-factor=mobile --only-categories=performance,seo,accessibility
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Marketplace home and featured products |
| `/products` | Searchable, filterable, sortable database catalogue |
| `/products/[id]` | Product details, live stock polling, reservations, wishlist and eligible reviews |
| `/categories/[...path]` | Category pages, including nested categories |
| `/vendors` and `/vendors/[slug]` | Approved vendor directory and storefronts |
| `/help/[[...slug]]` | Help topics and pre-built example articles |
| `/login`, `/register` | Password login and buyer/vendor registration |
| `/account/*` | Buyer overview, orders and wishlist protected by authentication and role checks |
| `/vendor/*` | Vendor product management and order updates, protected by ownership and role checks |
| `/admin/*` | Admin overview and pending vendor approvals |
| `/api/products` | Cursor-based database product search |
| `/api/products/[id]/stock` | Uncached database stock response |
| `/api/health` | Checks the PostgreSQL connection |
| `POST /api/revalidate` | Secret-protected invalidation for public catalogue data |
| `/uploads/[filename]` | Serves validated vendor product images from local storage |

Route groups such as `(market)`, `(auth)`, `(buyer)`, `(vendor)` and `(admin)` organize the source without appearing in URLs.

## Rendering and navigation examples

- Public database queries use a 60-second tagged cache; product edits can invalidate it through the protected revalidation endpoint.
- Vendor and category paths are generated from PostgreSQL; new paths can be rendered on their first request.
- Help topics use `generateStaticParams`, including the `/help` index.
- Search uses a small Client Component and replaces the URL after a short debounce.
- The stock label polls its Route Handler every ten seconds; its endpoint sends `Cache-Control: no-store`.
- Product detail pages provide metadata and Product JSON-LD.
- `template.tsx` remounts on navigation so its simple entrance animation runs each time.

## Current demo limits

The local PostgreSQL database has been migrated and seeded with 500 users, 50 vendors, 2,000 products, and 5,000 orders. Public marketplace pages and product APIs query PostgreSQL and show only published products from approved vendors. Registration and login hash passwords, create signed HTTP-only sessions, and restrict buyer, vendor, and admin areas by role. Buyers can reserve in-stock items, view their own orders, save products, and review items after a completed order. Approved vendors can manage their listings, upload up to five JPEG, PNG, or WebP images per product (5 MB each), and update orders for their products; admins can approve pending shops. Uploads are stored in the local `uploads/products` directory, which is intentionally ignored by Git. The buyer overview shows recent orders and saved products. New vendor accounts start pending approval. Rate limiting is process-local, suitable for this local class project but not shared across multiple app servers. Unit tests, the reservation-concurrency test, the automated registration-to-order browser flow, and vendor image upload/serving have been checked. Basic keyboard, form-label, focus, contrast, semantic, and image-alt checks have been reviewed. Local database plans, keyset catalogue navigation, and structured API logs are implemented. Mobile Lighthouse scores and full request-duration instrumentation remain below/incomplete against the rubric; deployment needs an authorized production host and database. The source is public at [github.com/blackwatermelon0000/campusmart](https://github.com/blackwatermelon0000/campusmart). The final report and presentation are prepared separately.

## Environment variables

`.env.example` contains placeholders only and is safe to commit. Copy it to `.env` for Prisma commands and `.env.local` for the Next.js app; both local files are ignored by Git. Never publish your local database, session, or revalidation secrets.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Local PostgreSQL connection string used by Prisma |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used by sitemap and robots metadata |
| `SEED_DEMO_PASSWORD` | Password assigned to the generated local demo accounts |
| `REVALIDATION_SECRET` | Private header secret for `POST /api/revalidate` |
| `SESSION_SECRET` | Random secret of at least 32 characters used to sign sessions |
| `POSTGRES_PASSWORD` | Local-only database password used by the optional Docker Compose service |
