# Individual Contributions

## James Kariuki

**Role:** full stack, testing, deployment, documentation

### Summary

Water Point Reporter is a full-stack application for tracking the operational status of community water points in Kenya, built around SDG 6 (Clean Water and Sanitation). I designed and built the project end to end: the NestJS/Prisma/PostgreSQL API, JWT authentication and role-based admin access, water-point CRUD, community report submission, the confidence-score algorithm, the React/Vite dashboard with a Leaflet map, and the automated unit, API, and UI tests. I also prepared the local setup, environment templates, seed data, and the Render/Vercel deployment and rollback runbook.

### What I built

#### Foundation

- Scaffolded the NestJS API entry point and root module in `api/src/main.ts` and `api/src/app.module.ts`.
- Defined the PostgreSQL data model for users, water points, and reports in `api/prisma/schema.prisma`, with the initial SQL migration in `api/prisma/migrations/20261205202434_init/migration.sql`.
- Configured the Prisma 7 client through `api/prisma7.config.ts` and the `PrismaPg` adapter in `api/src/prisma/prisma.service.ts`.
- Added environment validation for required database and JWT settings in `api/src/config/env.validation.ts`.
- Scaffolded the React client in `client/src/main.tsx` and `client/src/App.tsx`, with the shared axios instance in `client/src/api.ts` and auth state in `client/src/AuthProvider.tsx`.

#### Core features

- Implemented registration and login endpoints in `api/src/auth/auth.controller.ts` and token signing in `api/src/auth/auth.service.ts`.
- Added JWT request validation in `api/src/auth/jwt.strategy.ts`.
- Enforced role-based access with `api/src/auth/roles.guard.ts` and `api/src/auth/roles.decorator.ts`.
- Built admin-only water-point CRUD in `api/src/water-points/water-points.controller.ts`, `water-points.service.ts`, and the DTOs under `api/src/water-points/dto/`.
- Added the authenticated report routes and current-user decorator in `api/src/water-points/water-points.controller.ts` and `api/src/auth/current-user.decorator.ts`.
- Built the admin water-point table and inline create/edit/delete form in `client/src/pages/WaterPointsAdmin.tsx`, routed at `/admin/water-points` in `client/src/App.tsx`.
- Built the dashboard card grid, report submission form, and report-history panel in `client/src/pages/Dashboard.tsx`.

#### Advanced feature

- Implemented the confidence algorithm in `api/src/water-points/confidence.ts` using a 14-day half-life, 4-decimal scores, and `HIGH` / `MEDIUM` / `LOW` / `UNKNOWN` tiers.
- Wired confidence into the list and detail endpoints in `api/src/water-points/water-points.service.ts`, including batched report loading for the list.
- Added the Leaflet map with status-coloured pins and confidence popups in `client/src/components/WaterPointsMap.tsx`.
- Added token role decoding in `client/src/lib/jwt.ts` with the `client/src/hooks/useRole.ts` hook.
- Added relative timestamp formatting in `client/src/lib/timeAgo.ts`.

#### Testing

- Added confidence and mocked-Prisma service tests in `api/src/water-points/water-points.service.spec.ts`.
- Added auth and guard unit tests in `api/src/auth/auth.service.spec.ts`, `api/src/auth/jwt.strategy.spec.ts`, and `api/src/auth/roles.guard.spec.ts`.
- Added HTTP e2e coverage for auth, role protection, CRUD, report submission, validation, and cleanup in `api/test/app.e2e-spec.ts` and `api/test/water-points.e2e-spec.ts`.
- Added client tests for routing, login, and auth persistence in `client/src/App.test.tsx`, `client/src/pages/Login.test.tsx`, and `client/src/AuthProvider.test.tsx`.

#### Deployment

- Added the production build/start scripts (`prebuild`, `build`, `start:prod`) in `api/package.json`.
- Added the client build and preview scripts in `client/package.json`.
- Documented required environment variables in `api/.env.example` and `client/.env.example`.
- Added example water points, reports, and demo users in `api/prisma/seed.ts`.
- Wrote the Render/Vercel deployment, CORS wiring, issue-resolution, and rollback runbook in `DEPLOYMENT.md`.

#### Documentation

- Wrote the project overview, setup instructions, feature list, tech stack, structure, and API reference in `README.md`.
- Wrote the deployment and rollback procedures in `DEPLOYMENT.md`.
- Documented the solo contribution breakdown in `CONTRIBUTIONS.md`.
- Kept the branch, commit, Prisma, testing, and PR workflow in `CONTRIBUTING.md`.

### What I would improve with more time

- Add a password reset and email verification flow so users are not locked out permanently.
- Add pagination and filtering to `GET /water-points` for larger directories.
- Cache or precompute confidence scores instead of recalculating them on every list/detail request.
- Add an admin report-moderation flow for removing spam or abusive reports.
- Add an SMS or offline-first/PWA reporting path for areas with limited connectivity.
