# Water Point Reporter

A full-stack web app for tracking whether community water points in Kenya are working or broken, with confidence-weighted community reports and an admin-managed directory (SDG 6: Clean Water and Sanitation).

## Live URLs

| Service  | URL                                       |
| -------- | ----------------------------------------- |
| Frontend | https://water-point-reporter.vercel.app   |
| Backend  | https://water-point-reporter.onrender.com |

## Screenshots

![Dashboard with the Leaflet map, water-point cards, and confidence scores](./docs/screenshots/dashboard.png)

![Admin water-point management table and form](./docs/screenshots/admin.png)

![Submitting a working/broken report from the dashboard](./docs/screenshots/report.png)

## Features

### Authentication

- Register and log in with email + password.
- JWT access tokens with `COMMUNITY` and `ADMIN` roles.
- Protected client routes and server-side role guards.

### Water Points

- Admin-only create, update, and delete.
- Directory fields: name, type (borehole/well/spring), ward, latitude, longitude.
- Admin management page with inline create/edit form and delete actions.

### Reports

- Any authenticated user can report a water point as `WORKING` or `BROKEN`.
- Optional note (up to 500 characters).
- Latest 20 reports per water point, ordered newest first.
- Dashboard shows the latest status and relative report time.

### Map & Confidence

- Leaflet/OpenStreetMap map with green, red, or grey status pins.
- Popups show point details, latest report time, and confidence.
- Confidence score uses report recency (14-day half-life) and volume, with `HIGH` / `MEDIUM` / `LOW` / `UNKNOWN` tiers.
- Selecting a map pin scrolls to the matching water-point card.

## Tech Stack

| Layer    | Stack                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Backend  | NestJS 11+ (this repo runs 12), Prisma 7, PostgreSQL, JWT/Passport, class-validator, Jest, Supertest               |
| Frontend | React 18+ (this repo runs 19), Vite 8, React Router v6-compatible API (v7 installed), Leaflet/react-leaflet, axios |

## Project Structure

```text
api/
  src/             NestJS modules, controllers, services, DTOs, guards, confidence logic
  prisma/          Prisma schema, migrations, and example seed data
  test/            Supertest e2e tests for auth, roles, CRUD, reports, and validation
client/
  src/             React pages, components, hooks, API client, and helpers
  public/          Static assets
```

## Prerequisites

- Node.js `^20.19` or `^22.12` or `>=24` (Node 24 is recommended; this repository is tested on Node 24)
- PostgreSQL 15+ (local or hosted)

## Environment Variables

| Variable        | Location      | Required          | Notes                                                                |
| --------------- | ------------- | ----------------- | -------------------------------------------------------------------- |
| `DATABASE_URL`  | `api/.env`    | Yes               | PostgreSQL connection string                                         |
| `JWT_SECRET`    | `api/.env`    | Yes               | At least 32 characters; generate with `openssl rand -hex 32`         |
| `PORT`          | `api/.env`    | No                | Defaults to `3000`                                                   |
| `CLIENT_ORIGIN` | `api/.env`    | No                | Comma-separated allowed origins; defaults to `http://localhost:5173` |
| `VITE_API_URL`  | `client/.env` | Yes in production | API base URL; development falls back to `http://localhost:3000`      |

## Setup

### Backend

```bash
cd api
npm install
cp .env.example .env   # set DATABASE_URL and JWT_SECRET
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed     # optional: loads example water points and reports
npm run start:dev
```

> The seed script clears existing water points and reports before inserting sample data. It also creates two demo users: `seed-admin@example.com` / `password123` (`ADMIN`) and `seed-patron@example.com` / `password123` (`COMMUNITY`). Skip the seed step if you already have local data you want to keep.

### Frontend

```bash
cd client
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3000
npm run dev
```

The Vite dev server runs on port 5173.

## API Reference

| Method | Path                        | Auth        | Purpose                                         |
| ------ | --------------------------- | ----------- | ----------------------------------------------- |
| GET    | `/`                         | Public      | Root greeting                                   |
| POST   | `/auth/register`            | Public      | Create a community account and return a JWT     |
| POST   | `/auth/login`               | Public      | Authenticate and return a JWT                   |
| GET    | `/water-points`             | JWT         | List water points with latest status/confidence |
| GET    | `/water-points/:id`         | JWT         | Get one water point                             |
| GET    | `/water-points/:id/reports` | JWT         | Get the latest 20 reports for a water point     |
| POST   | `/water-points/:id/reports` | JWT         | Submit a `WORKING` or `BROKEN` report           |
| POST   | `/water-points`             | JWT + ADMIN | Create a water point                            |
| PATCH  | `/water-points/:id`         | JWT + ADMIN | Update a water point                            |
| DELETE | `/water-points/:id`         | JWT + ADMIN | Delete a water point (204 No Content)           |

## Testing

From `api/`:

```bash
npm run test
npm run test:e2e
```

- `npm run test` runs Jest unit tests with mocked Prisma, covering the confidence algorithm and service query behavior.
- `npm run test:e2e` boots the real NestJS app against PostgreSQL and uses Supertest to verify auth, roles, CRUD, reports, validation, and cleanup-sensitive flows.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for branch, commit, Prisma, testing, and PR guidelines.

## License

[MIT](./LICENSE)
