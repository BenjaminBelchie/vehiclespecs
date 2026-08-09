# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

VehicleSpecs — a UK car lookup site. A user enters a registration plate, the app pulls DVLA vehicle data and DVSA MOT history, lets them pick a trim/spec from an internal database, and (when signed in) save cars to a garage. Full requirements live in [vehiclespecs-feature-spec.md](vehiclespecs-feature-spec.md).

T3 stack: Next.js 15 App Router, tRPC v11, Drizzle + Postgres, Clerk, Tailwind v4, Biome.

## Integrations

| Integration | Where | Notes |
|---|---|---|
| DVLA Vehicle Enquiry API | [src/server/api/clients/dvla.ts](src/server/api/clients/dvla.ts) | `x-api-key` header. Cached in `dvla_cache` for 1h. |
| DVSA MOT History API | [src/server/api/clients/mot.ts](src/server/api/clients/mot.ts) | OAuth2 client-credentials + API key; token cached in-process. Cached in `mot_history_cache` for 24h. Spec: [mot_history_open_api_specification.yml](mot_history_open_api_specification.yml) |
| Clerk | [src/middleware.ts](src/middleware.ts), [src/server/api/trpc.ts](src/server/api/trpc.ts) | No local users table — `savedCars.clerkUserId` is the Clerk `userId`. |
| Postgres (Drizzle) | [src/server/db/](src/server/db/) | Local dev DB via `./start-database.sh` (Docker/WSL). |

All env vars are declared and validated in [src/env.js](src/env.js) — add new ones there, not just to `.env`.

## Architecture

- **Data flow:** client component → tRPC hook (`~/trpc/react`) → router in [src/server/api/routers/](src/server/api/routers/) → service in [src/server/api/services/](src/server/api/services/) → cache check in Postgres → external API on miss → upsert cache. The `vehicle` and `mot` services share the same cached-lookup shape (normalise reg → check `fetchedAt` age → fetch → `onConflictDoUpdate`).
- **Registrations are always normalised** (whitespace stripped, uppercased) before any cache read/write or API call — via [services/registration.ts](src/server/api/services/registration.ts), which also exports the `registrationNumber` input schema that normalises before checking length.
- **Procedures:** `publicProcedure` for lookups, `authedProcedure` (guarantees `ctx.userId`) for anything garage-related.
- **External responses are Zod-parsed** at the client boundary; the raw JSON is also stored in `dvla_cache.rawResponse`.
- **Routes:** `/` (reg search) → `/vehicle?reg=XXX` (DVLA grid, MOT history, trim selector, save) and `/garage` (saved cars). Server pages are thin; the work happens in the colocated `"use client"` component.
- **Services vs routers:** every router's logic lives in [src/server/api/services/](src/server/api/services/) — plain functions taking `Db` first, with the Zod input schemas exported alongside, tested in isolation. Routers only define procedures and delegate; keep them that way. Services that call an external API take the client function as a trailing parameter defaulted to the real one, so tests inject a stub instead of mocking modules.
- **[src/lib/](src/lib/)** holds shared pure helpers used across components (e.g. date formatting). Logic specific to a single component instead lives in a colocated `*.helpers.ts` file next to its `.tsx`, extracted so it can be unit tested without rendering.

## Code comments

Write code that explains itself — clear names, small functions, obvious structure — instead of narrating it in comments. Applies to all code written in this repo.

- Only comment when the code genuinely can't carry the meaning: a non-obvious *why*, a workaround, a business rule, or a surprising external-API quirk.
- Keep them to a single short line where possible.
- No comments that restate the code, no section banners, no commented-out code, no changelog notes.

## Quality gates

Run after every change:

```bash
npm run typecheck   # tsc --noEmit
npm run check       # biome lint + format (use check:write to autofix)
npm test            # vitest run
npm run build       # next build — catches RSC/client boundary errors
npm run test:e2e    # playwright — needs Postgres and .env.e2e
```

Tests live in a top-level [tests/](tests/) tree mirroring `src/`. Test files import from `src/` using the `~/*` alias; test-support utilities under `tests/support/` are imported via `~~/*` — see [tests/support/db.ts](tests/support/db.ts) for the Vitest/PGlite setup (in-process Postgres, no Docker). Run `npm run test:coverage` for a coverage report. Schema changes also need `npm run db:generate` (writes a migration to [drizzle/](drizzle/)) then `npm run db:push` or `npm run db:migrate`.

Two separate test trees:

- **[tests/](tests/)** — Vitest, mirroring `src/`. In-process Postgres via PGlite, no
  Docker, no server. Services and clients are tested in isolation with injected stubs.
- **[e2e/](e2e/)** — Playwright, driving a production build on port 3001 against a
  dedicated `vehiclespecs_e2e` database. DVLA and DVSA are never called: the happy paths
  seed `dvla_cache` / `mot_history_cache` so the services find a cache hit, and the
  cache-miss branches hit a local stub server on port 3002 that `DVLA_API_BASE_URL`,
  `DVLA_MOT_HISTORY_BASE_URL` and `DVLA_MOT_HISTORY_TOKEN_URL` are pointed at.

Running `e2e/` for the first time needs `.env.e2e` (copy `.env.e2e.example`) and a Clerk
dev-instance user matching `E2E_CLERK_USER_EMAIL`. The database is created and migrated
automatically. Tests run with `workers: 1` because each one truncates every table.

The app-under-test server uses `reuseExistingServer` locally, so a process already listening on port 3001 is adopted rather than replaced. If that were a `next start` pointed at the real `.env`, the suite would silently run against the dev database and the live APIs. The second `db-setup` test guards against exactly this: it loads a probe registration and asserts the stub's canned response, failing loudly if the server on 3001 is not the e2e app.
