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
