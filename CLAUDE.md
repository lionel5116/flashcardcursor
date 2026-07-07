# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

The most relevant consequence of the above in this codebase: **Middleware is now called Proxy.** The file is `src/proxy.ts` (not `middleware.ts`). Its `config.matcher` must keep `/__clerk/:path*` listed after the `/(api|trpc)(.*)` entry — Clerk's auto-proxy route depends on it.

## Commands

From the repo root:
```bash
npm run dev            # runs frontend + backend together via concurrently
npm run dev:frontend   # next dev only
npm run dev:backend    # backend only (npm --prefix backend run dev)
npm run kill           # frees ports 3000, 3001, 4000 (kills whatever's listening)
npm run build          # frontend production build (also runs the TypeScript check)
npm run start          # run the frontend production build
npm run lint           # eslint
```

Backend (`/backend`), if working there directly:
```bash
npm run start   # node server.js
npm run dev     # node --watch server.js
```

There is no test suite configured in either project yet.

## Environment variables

Frontend — set in `.env.local` (gitignored, not checked into the repo):

- Clerk keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, sign-in/sign-up URL vars)

Backend — set in `backend/.env` (gitignored; see `backend/.env.example` for the shape):

- `PORT` — port the Express server listens on (`4000`)
- `DATABASE_URL` — connection string for the local Postgres database (`FlashCardCursorDB`)

## Architecture

Next.js App Router project (`src/app`) using Tailwind CSS v4 and shadcn/ui, with Clerk for authentication.

- **Auth (Clerk)**: `src/proxy.ts` runs `clerkMiddleware` on every request and calls `auth.protect()` for any route that isn't `/sign-in` or `/sign-up` — the app is auth-gated by default, not opt-in per route. `ClerkProvider` wraps the app in `src/app/layout.tsx`, which also renders the global sign-in/sign-up/user-button header (via Clerk's `Show` component) for every page. Sign-in and sign-up pages live at `src/app/sign-in/[[...sign-in]]/page.tsx` and `src/app/sign-up/[[...sign-up]]/page.tsx`. Auth keys are in `.env.local`.
- **shadcn/ui**: configured via `components.json` — style `base-nova`, base color `neutral`, base library **Base UI** (not Radix; see `@base-ui/react` in dependencies). Components live in `src/components/ui/`, added with `npx shadcn@latest add <component>`. Note: the `form` registry item currently has no source files for the `base-nova` style — build forms manually with `react-hook-form` + `zod`/`@hookform/resolvers` against the `Label`/`Input` primitives rather than expecting a shadcn `form.tsx` wrapper.
- **Clerk + shadcn theming**: `@clerk/ui`'s `shadcn` theme is applied via `appearance={{ theme: shadcn }}` on `ClerkProvider`, and `@clerk/ui/themes/shadcn.css` is imported in `src/app/globals.css` so Clerk's components match the shadcn design tokens.
- **Styling**: `src/app/globals.css` defines the shadcn theme tokens (colors, radius, sidebar/chart tokens) as CSS variables under `@theme inline`, with light values in `:root` and dark overrides in `.dark`. The app forces dark mode by adding the `dark` class directly on `<html>` in `layout.tsx` — there is no light/dark toggle.
  - If re-running `shadcn init`, watch for it writing `--font-sans: var(--font-sans)` in `@theme inline` — this is circular and breaks font loading under Tailwind v4. It must reference the literal Geist font names instead (already fixed in this repo).
- **Path alias**: `@/*` maps to `src/*` (see `tsconfig.json` and `components.json` aliases).
- **Backend API**: `backend/` is a separate, plain-JS Express app (its own `package.json`, not part of the Next.js `npm` workspace) that talks to the local Postgres database (`FlashCardCursorDB`, raw `pg`, no ORM) via `backend/db/config.js`. Structure mirrors a standard Express layout: `routes/` -> `controllers/` -> `db/`, with request-agnostic helpers in `helpers/`.
- **Data model**: no local `users` table — Clerk is the source of truth for identity, and rows are scoped to a user via the Clerk user ID stored as a plain string. `decks` has `owner_clerk_id` (Clerk user ID) + `title`/`description`; `cards` belongs to a `deck` (`deck_id`, `ON DELETE CASCADE`) with `front`/`back` text. See `backend/schema.sql`.
- **Backend auth**: the Express API does not verify Clerk sessions yet. Every route under `/api/decks` and `/api/cards` instead goes through `helpers/requireUserId.js`, which trusts a plain `x-clerk-user-id` header as the caller's identity (401s if missing) — nothing currently checks that header against a real Clerk session. Replace this with real verification (e.g. `@clerk/express`) before exposing the API beyond local dev.
  - Real test user ID (lioneljones5116@gmail.com's Clerk account) for exercising this header locally: `user_3G9bl3MOb9JtOZ91OdKGFQDD0pZ`
- **Deck/card ownership**: `controllers/decksController.js` exports `findOwnedDeck(deckId, ownerClerkId)`, reused by `controllers/cardsController.js` (and its own `findOwnedCard`) so every card operation is authorized transitively through its parent deck's `owner_clerk_id` — a request for a deck/card you don't own 404s rather than 403s, to avoid confirming other users' deck IDs exist.
- **Routes**: `POST/GET /api/decks`, `GET/PATCH/DELETE /api/decks/:deckId`, `POST/GET /api/decks/:deckId/cards` (nested, for creating/listing a deck's cards), `GET/PATCH/DELETE /api/cards/:cardId` (standalone, for operating on a single card by its own id).
