# AGENTS.md

## Layout

- `api/` — NestJS 12 + Prisma 7/PostgreSQL API, port 3000.
- `client/` — React 19 + Vite 8 + TypeScript, port 5173.
- No root `package.json` or workspace: run `npm install` and scripts inside each app.
- `api/AGENTS.md` has additional NestJS guidance. `api/.agents/`, `api/.claude/`, and `api/.windsurf/` contain vendored Prisma skill docs, not app code.
- The API uses a CommonJS build (`module: nodenext`); it relies on Node `^22.12 || >=24` so CommonJS can load Nest's ESM-only packages.
- The client reads `VITE_API_URL` (development fallback: `http://localhost:3000`) and fails fast in production if it is unset. API CORS uses `CLIENT_ORIGIN`, defaulting to `http://localhost:5173`.

## Commands

In `api/`:

- `npm run start:dev` / `npm run start:prod` — dev watch server / built server
- `npm run build` — regenerate Prisma client, then `nest build`
- `npm run lint` — oxlint with type-aware rules (not ESLint)
- `npm test` — Jest unit tests. Single file: `npm test -- src/auth/auth.service.spec.ts`. Focused test: `npm test -- src/auth/auth.service.spec.ts -t "logs in"`.
- `npm run test:e2e` — full-app e2e tests; requires PostgreSQL and runs in band.
- `npm run prisma:generate` — regenerate `src/generated/prisma`
- `npm run db:seed` — create/update the admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`

In `client/`:

- `npm run dev` — Vite dev server
- `npm run build` — typecheck (`tsc -b`) and production build
- `npm run lint` — ESLint
- `npm run typecheck` — typecheck only
- `npm test` — Vitest + React Testing Library

## Prisma

- Config is `api/prisma7.config.ts` (not the default `prisma.config.ts`); the Prisma 7 CLI auto-loads it. Run `npx prisma ...` from `api/`.
- The generated client is not committed. `api/prisma/schema.prisma` uses the `prisma-client` generator with `output = "../src/generated/prisma"`; `postinstall` and `prebuild` regenerate it.
- Never edit files under `api/src/generated/prisma/`.
- Migrations live in `api/prisma/migrations/`. Use `npx prisma migrate dev --name <name>` in development and `npm run db:migrate:deploy` in production.
- The Prisma client is imported from `src/generated/prisma/client` (not `@prisma/client`) and uses the `PrismaPg` adapter.

## Testing notes

- Both Jest configs map relative `.js` imports to extensionless paths so ts-jest can load the generated Prisma client. Keep that mapping.
- E2E tests boot `AppModule`, connect to the configured PostgreSQL database, and clean up test users in `afterAll`.
- Client tests run under jsdom; `src/test/setup.ts` clears localStorage and Testing Library state between tests.
- CI is in `.github/workflows/ci.yml` and runs API tests against a PostgreSQL service.

## Current scope

- Auth is implemented: register, login, JWT guard, and role guard.
- `POST /water-points` is an admin-only placeholder returning `501`; do not treat it as a working feature.
- The client dashboard is a protected placeholder.
