# API

NestJS 12 API for the Water Point Reporter.

See the repository [README](../README.md) for setup and commands.

## Quick start

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npm run start:dev
```

The API listens on `http://localhost:3000` by default.

## Current endpoints

- `GET /` — health/greeting
- `POST /auth/register` — create a community user and return a JWT
- `POST /auth/login` — authenticate and return a JWT
- `POST /water-points` — admin-only placeholder (returns `501`)

## Tests

```bash
npm run lint
npm run build
npm test
npm run test:e2e
```

E2E tests start the full application and require a reachable PostgreSQL
database. They use the same `DATABASE_URL` as the app and clean up the users
they create.
