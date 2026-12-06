# API

NestJS 12 API for the Water Point Reporter.

See the repository [README](../README.md) for setup and commands.

## Quick start

```bash
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma generate
npx prisma db seed   # optional: loads example data and demo users
npm run start:dev
```

The API listens on `http://localhost:3000` by default.

## Current endpoints

See the [API Reference](../README.md#api-reference) in the root README for the full endpoint list. All `/water-points` routes require a JWT, and create, update, and delete require the `ADMIN` role.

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
