# Water Point Reporter

A small full-stack app for reporting the status of community water points.

- `api/` — NestJS 12, Prisma 7, PostgreSQL
- `client/` — React 19, Vite 8, TypeScript

## Prerequisites

- Node.js `^22.12` or `>=24` (`.nvmrc` uses Node 24)
- PostgreSQL running locally, or a reachable PostgreSQL connection string
- npm

## Setup

### API

```bash
cd api
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL and JWT_SECRET.
npx prisma migrate dev
npm run db:seed   # optional: creates the ADMIN_EMAIL user
npm run start:dev
```

The API starts at `http://localhost:3000`. `npm install` runs `prisma generate`
through the `postinstall` script; `npm run build` also regenerates the client.

### Client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The client starts at `http://localhost:5173`.

## Environment

`api/.env.example`:

- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` — at least 32 characters; generate one with `openssl rand -hex 32`
- `PORT` — optional, defaults to `3000`
- `CLIENT_ORIGIN` — optional, defaults to `http://localhost:5173`
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — optional, used by `npm run db:seed`

`client/.env.example`:

- `VITE_API_URL` — API base URL, for example `http://localhost:3000`

## Commands

### API (`cd api`)

| Command                     | Purpose                                           |
| --------------------------- | ------------------------------------------------- |
| `npm run start:dev`         | Development server with watch mode                |
| `npm run build`             | Regenerate the Prisma client and build to `dist/` |
| `npm run start:prod`        | Run the built server                              |
| `npm run lint`              | Type-aware lint with oxlint                       |
| `npm test`                  | Unit tests (Jest)                                 |
| `npm run test:e2e`          | End-to-end tests; requires PostgreSQL             |
| `npm run prisma:generate`   | Regenerate `src/generated/prisma`                 |
| `npx prisma migrate dev`    | Apply schema changes in development               |
| `npm run db:migrate:deploy` | Apply committed migrations in production          |
| `npm run db:seed`           | Create/update the admin user from env             |

### Client (`cd client`)

| Command             | Purpose                            |
| ------------------- | ---------------------------------- |
| `npm run dev`       | Vite development server            |
| `npm run build`     | Typecheck and build for production |
| `npm run lint`      | ESLint                             |
| `npm run typecheck` | Typecheck only                     |
| `npm test`          | Vitest tests                       |

## Architecture notes

- The API compiles to CommonJS with `module: nodenext`. Nest 12 packages are
  ESM-only, so Node must be `^22.12` or `>=24` for `require(esm)` support.
- The Prisma client is generated into `api/src/generated/prisma` and is not
  committed. Regenerate it with `npm run prisma:generate`; do not edit it.
- `api/prisma7.config.ts` is the Prisma 7 CLI config and loads `.env`.
- The API currently exposes auth routes and an admin-only placeholder for
  water-point creation. The client implements login, registration, and the
  protected dashboard shell.

## CI

`.github/workflows/ci.yml` runs API lint/build/unit/e2e tests against a
PostgreSQL service, and client lint/build/tests.
