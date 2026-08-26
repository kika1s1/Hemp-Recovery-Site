# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Natural Hemp Topicals (`artifacts/natural-hemp`)
- **Type**: react-vite (static frontend, no backend)
- **Preview path**: `/` (root)
- **Purpose**: Premium ecommerce site for Natural Hemp Topicals CBD brand
- **Pages**: Home (`/`), Products (`/products`), Product Detail (`/products/:slug`), About (`/about`), Contact (`/contact`)
- **Products**: Recovery Pro, Swing Oil Roll On, After The Sun Spray On with Aloe, Hands & Feet with Magnesium
- **Design**: Deep forest green + gold/amber brand palette, Fraunces headings, Plus Jakarta Sans body text
- **Assets**: All product label images from `attached_assets/` directory via `@assets/` Vite alias

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Commerce and super-admin setup

The storefront includes a persistent multi-product cart, Stripe Checkout, customer order tracking, and a protected super-admin dashboard at `/admin`.

Required production configuration:

- `DATABASE_URL` — PostgreSQL connection used for orders, order items, and Stripe sync
- Stripe integration — connected through Replit Integrations (provides connector credentials and webhook secret)
- `ADMIN_EMAIL` — super-admin sign-in email
- `ADMIN_PASSWORD` — strong super-admin password
- `ADMIN_SESSION_SECRET` — long random value used to sign HTTP-only admin sessions
- `PUBLIC_URL` — optional canonical deployed origin used for Stripe return URLs

Before the first production checkout, apply the Drizzle schema with:

`pnpm --filter @workspace/db run push`

In development only, the admin portal falls back to `admin@naturalhemp.com` / `Admin123!`. Production has no fallback credentials and remains locked until the three admin environment variables are set.

### Stripe demo walkthrough

The API supports either the Replit Stripe connector or direct Stripe environment variables. Direct variables take precedence, which makes local test mode predictable.

1. In the Stripe Dashboard, enable test mode and copy your `sk_test_...` secret key into `STRIPE_SECRET_KEY`. Never commit it.
2. Start PostgreSQL and apply the schema with `pnpm --filter @workspace/db run push`.
3. Start the API on port 3001 with `PORT=3001`, `DATABASE_URL`, `STRIPE_SECRET_KEY`, and `PUBLIC_URL=http://localhost:5173`.
4. Start the storefront with `PORT=5173 BASE_PATH=/ API_PROXY_TARGET=http://localhost:3001 pnpm --filter @workspace/natural-hemp run dev`.
5. For webhook testing, run `stripe listen --forward-to localhost:3001/api/stripe/webhook` and put the printed `whsec_...` value in `STRIPE_WEBHOOK_SECRET`, then restart the API.
6. Add a product, open `/checkout`, and confirm the amber “Stripe demo mode” banner. Continue to hosted Stripe Checkout and use `4242 4242 4242 4242`, any future expiry, any three-digit CVC, and any ZIP.
7. Confirm the return page, admin revenue totals, order processing state, shipment update, and customer tracking lookup.

Run `pnpm test`, `pnpm run typecheck`, and `PORT=4173 BASE_PATH=/ pnpm --filter @workspace/natural-hemp run build` before deployment.
