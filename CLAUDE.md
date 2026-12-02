# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Package manager: **pnpm** (no package-lock.json). Next.js 16 (App Router, `src/` dir, `@/*` alias, **Cache Components on**), TypeScript, Tailwind 4, Better Auth, Drizzle ORM, Neon Postgres. No test runner is configured.

## Commands

```bash
pnpm dev          # dev server on :3000
pnpm build        # production build (needs a working DATABASE_URL: product pages are prerendered from the DB)
pnpm lint         # eslint
pnpm exec tsc --noEmit     # type check (run `pnpm exec next typegen` first if LayoutProps/PageProps globals are missing)
pnpm db:generate  # drizzle-kit: SQL migration from schema changes
pnpm db:migrate   # apply migrations
pnpm db:seed      # idempotent catalog seed
pnpm db:studio
```

Setup: copy `.env.example` to `.env.local` and set `DATABASE_URL` (Neon pooled string) and `BETTER_AUTH_SECRET`. Sanity check: `/api/auth/ok` returns `{"ok":true}`.

## Database conventions

- **Scope:** the catalog is only `categories`, `products` and stock. Don't add carts, orders, payments, reviews, wishlists or product variants unless asked.
- **Migrations:** change `src/db/schema.ts`, then `pnpm db:generate` and `pnpm db:migrate`. Commit the generated `drizzle/*` files. Don't use `db:push`, and never edit a migration that has been applied.
- **Keys:** `id` is an internal `integer … generated always as identity`. `slug` (unique) is the public identifier used in URLs.
- **Money:** prices are integers in cents (`price_cents`). Format only via `formatPrice(cents)` in `src/lib/format.ts`.
- **Stock:** stock is a non-negative integer column on `products` (one count per product while there are no variants). The in-stock, low-stock and sold-out labels are derived by `stockState()` and never stored.
- **Relationships:** `products.category_id` references `categories.id` with `ON DELETE RESTRICT`. Declare Drizzle `relations()` on both sides.
- **Constraints:** put value checks in the DB (`check(...)`, for example `>= 0`), not only in app code. Every table gets `created_at` / `updated_at` (`timestamptz`; `updated_at` uses `$onUpdate`).
- **Reads:** storefront code reads catalog data only through `src/lib/catalog.ts`. Each function there uses `"use cache"` + `cacheLife("minutes")` + `cacheTag(CATALOG_TAG)` and returns flat, serialisable view types, not raw rows. Don't query `db` directly from pages or components.
- **Writes:** any write to products, categories or stock must call `revalidateTag(CATALOG_TAG)`.
- **Seed:** `src/db/seed.ts` must stay idempotent (upsert on `slug`).
- **Driver:** the Neon HTTP driver (`drizzle-orm/neon-http`) has no interactive transactions. Use `db.batch([...])` for multi-statement writes.
- **Connections and env:** the app reads the pooled `DATABASE_URL`, and drizzle-kit migrations use the direct `DATABASE_URL_UNPOOLED`. Both are read with `parseEnv(config, [...])` from `@neon/env` against `neon.ts`, not raw `process.env`.
- **Neon project:** the link is in `.neon` (gitignored) and services are declared in `neon.ts` (Postgres only; `auth: false`). Edit `neon.ts` in place, never replace it, and apply changes with `npx neon@latest deploy`. That also re-pulls the env vars into `.env.local`. `.env.local` currently points at the **production** branch; use `neon checkout <name> --create` for a dev branch before risky schema work.

## Architecture

- `src/db/index.ts` exports the Drizzle `db`. It throws at import if `DATABASE_URL` is unset.
- `src/db/schema.ts` is the single schema entry point read by `drizzle.config.ts`. Migrations are output to `./drizzle`.
- `src/lib/auth.ts` is the server-side Better Auth instance (Drizzle adapter, `provider: "pg"`, email/password, `nextCookies()` plugin). Use it in server components and actions. `nextCookies` must stay last in `plugins` so cookies set from server actions work.
- `src/lib/auth-client.ts` is the React client for client components.
- `src/app/api/auth/[...all]/route.ts` mounts the Better Auth handler at `/api/auth/*`.

Better Auth tables are **not yet defined**, so auth calls fail until they are. To add them:

1. Generate them with `pnpm dlx @better-auth/cli generate --output src/db/auth-schema.ts`.
2. Re-export them from `src/db/schema.ts` (`export * from "./auth-schema"`).
3. Run `pnpm db:generate && pnpm db:migrate`.

Re-run the generator whenever auth plugins or config change the schema.

`drizzle.config.ts` loads `.env.local` (then `.env`) via dotenv, because drizzle-kit doesn't read Next's env files.
