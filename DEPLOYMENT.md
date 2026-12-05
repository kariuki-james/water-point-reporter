# Deployment

This runbook covers deploying the NestJS API to Render, the Vite client to Vercel, connecting them, and rolling back safely.

## Backend (Render)

### Prerequisites

- A Render account and access to the GitHub repository.
- A PostgreSQL database reachable from Render (Render Postgres or Prisma Postgres).
- Node.js >= 20.19.0 in the Render service.
- A long random `JWT_SECRET` (at least 32 characters; the API validates this on boot).

### Steps

1. Create a PostgreSQL instance and copy its connection string. Use the internal database URL when the API and database are in the same Render region.
2. Create a new **Web Service** from the repository and set the root directory to `api`.
3. Set the build command:

   ```bash
   npm ci && npm run build
   ```

   The `prebuild` script runs `npx prisma generate`, so the Prisma client exists before NestJS compiles and starts.

4. Set the start command:

   ```bash
   npm run start:prod
   ```

5. Add the environment variables:

   ```text
   DATABASE_URL=<Render or Prisma Postgres connection string>
   JWT_SECRET=<at least 32 random characters>
   CLIENT_ORIGIN=<exact Vercel production origin>
   ```

   Render provides `PORT`; the API reads it and falls back to `3000` locally.

6. Configure the pre-deploy command:

   ```yaml
   preDeployCommand: npx prisma migrate deploy
   startCommand: npm run start:prod
   ```

   `render.yaml` (or the equivalent Render service configuration) uses `preDeployCommand: npx prisma migrate deploy`. It does **not** run `prisma migrate deploy` inside `startCommand`. A failed migration aborts the deploy before the new version is promoted, so the previous version stays live instead of starting an app against an unmigrated schema.

7. Deploy the service and wait for the pre-deploy migration and service startup to complete.

## Frontend (Vercel)

### Prerequisites

- A Vercel account and access to the GitHub repository.
- The deployed Render API URL.
- Node.js >= 20.19.0 for the build.

### Steps

1. Import the repository into Vercel and create a new project.
2. Set the project root directory to `client`. Vercel should detect Vite automatically.
3. Use the build command:

   ```bash
   npm ci && npm run build
   ```

4. Set the output directory to `dist`.
5. Add the production environment variable:

   ```text
   VITE_API_URL=<exact Render backend URL, without a trailing slash>
   ```

6. Deploy. Vercel builds the SPA and serves the static `dist/` output.
7. Configure an SPA fallback so client-side routes such as `/dashboard` and `/admin/water-points` work on refresh. Rewrite all unknown paths to `/index.html`; otherwise Vercel returns a 404 for deep links.

## Post-deploy wiring

1. Set the API's CORS origin to the exact Vercel production URL. This repository reads `CLIENT_ORIGIN` in `api/src/main.ts`; some deployment notes call this value `FRONTEND_URL`. If you keep the name `FRONTEND_URL` in your environment, mirror the same value into `CLIENT_ORIGIN` because that is the variable the app reads.

   ```text
   CLIENT_ORIGIN=https://<PASTE VERCEL URL HERE>
   ```

   Include `https://` and do not add a trailing slash.

2. Redeploy the backend so the new CORS origin takes effect.
3. Verify CORS from a terminal:

   ```bash
   curl -i -X POST "https://<PASTE RENDER URL HERE>/auth/login" \
     -H "Origin: https://<PASTE VERCEL URL HERE>" \
     -H "Content-Type: application/json" \
     -d '{"email":"you@example.com","password":"your-password"}'
   ```

   The response should include `access-control-allow-origin` matching the exact Vercel origin. Then open the deployed frontend and verify login and water-point loading.

## Issues resolved during deployment

### PrismaClient is not exported at runtime

- **Symptom:** The deployed API failed to start with a runtime error saying `PrismaClient` was not exported or could not be found.
- **Cause:** The Render build step did not run `npx prisma generate`, so the generated Prisma client was missing from the deployment artifact.
- **Fix:** Added `npx prisma generate` to the build pipeline through the API's `prebuild` script.

### relation 'WaterPoint' does not exist on first request

- **Symptom:** The API started, but the first database-backed request returned a 500 error with `relation "WaterPoint" does not exist`.
- **Cause:** `prisma migrate deploy` had not run, or it ran in the wrong place during the deploy lifecycle.
- **Fix:** Moved `npx prisma migrate deploy` into Render's `preDeployCommand` so migrations complete before the new instance starts.

### CORS error on login from the deployed frontend

- **Symptom:** The browser blocked login requests from the Vercel site with a CORS error.
- **Cause:** `FRONTEND_URL` did not include the exact Vercel production origin expected by the API's CORS configuration.
- **Fix:** Set the exact Vercel production origin with `https://` and no trailing slash, then redeployed the backend.

## Rollback

- **Render:** Open the service's **Deploys** tab, select the previous successful deploy, and choose **Redeploy**.
- **Vercel:** Open the project's **Deployments** tab, select the previous deployment, and choose **Promote to Production**.
- **Warning:** Never roll the backend back past a migration unless the database schema is backward-compatible with the older application version.
