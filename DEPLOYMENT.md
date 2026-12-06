# Deployment

This runbook covers deploying the NestJS API to Render, the Vite client to Vercel, connecting them, and rolling back safely.

## Backend (Render)

The Render web service is configured manually in the Render Dashboard. This repository does not include a Render Blueprint (`render.yaml`). The production API is available at https://water-point-reporter.onrender.com.

### Prerequisites

- A Render account and access to the GitHub repository.
- A PostgreSQL database reachable from Render. Copy its connection string before creating the service. If the database is Render Postgres in the same region, use its **internal** connection URL. For an external provider, use the connection URL recommended by that provider.
- Node.js `^20.19` or `^22.12` or `>=24` in the Render service (Node 24 is recommended).
- A long random `JWT_SECRET` (at least 32 characters; the API validates this on boot).

### Steps

1. In the Render Dashboard, create a new **Web Service** and connect the GitHub repository.
2. Configure the service:

   | Setting        | Value                                                                                                 |
   | -------------- | ----------------------------------------------------------------------------------------------------- |
   | Name           | `water-point-reporter` (or your preferred name)                                                       |
   | Root Directory | `api`                                                                                                 |
   | Runtime        | Node                                                                                                  |
   | Build Command  | `npm install --production=false && npx prisma generate && npx prisma migrate deploy && npm run build` |
   | Start Command  | `node dist/main.js`                                                                                   |

   Migrations run during the build because `preDeployCommand` is only available on paid Render compute plans. If the service uses the free plan, keep `npx prisma migrate deploy` in the build command.

3. Add the environment variables in the Render Dashboard:

   ```text
   DATABASE_URL=<production PostgreSQL connection string>
   JWT_SECRET=<output of: openssl rand -hex 32>
   CLIENT_ORIGIN=https://water-point-reporter.vercel.app
   NODE_ENV=production
   ```

   Set these as environment variables in Render; they are not stored in this repository. If the database provider requires SSL, include the appropriate connection option in `DATABASE_URL` (for example, `?sslmode=require`).

   `CLIENT_ORIGIN` accepts a comma-separated allowlist. Add Vercel preview origins there if preview deployments need API access:

   ```text
   CLIENT_ORIGIN=https://water-point-reporter.vercel.app,https://water-point-reporter-git-example.vercel.app
   ```

   Render provides `PORT`; the API reads it and falls back to `3000` locally.

4. Deploy the service and wait for dependencies, Prisma generation, migrations, the build, and service startup to complete.
5. Verify the deployment:

   ```bash
   curl https://water-point-reporter.onrender.com/
   ```

   The response should be the root greeting (`Hello World!`).

## Frontend (Vercel)

### Prerequisites

- A Vercel account and access to the GitHub repository.
- The deployed Render API URL.
- Node.js `^20.19` or `^22.12` or `>=24` for the build (Node 24 is recommended).

### Steps

1. Import the repository into Vercel and create a new project.
2. Set the project root directory to `client`. Vercel detects Vite automatically.
3. [`client/vercel.json`](./client/vercel.json) defines the build command, output directory, and SPA rewrite:

   ```json
   {
     "framework": "vite",
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

   The rewrite makes client-side routes such as `/dashboard` and `/admin/water-points` work on refresh. Without it, Vercel returns a 404 for deep links.

4. Add the production environment variable:

   ```text
   VITE_API_URL=https://water-point-reporter.onrender.com
   ```

   The value must not have a trailing slash. Add the same variable to the Preview environment if preview deployments should call the API.

5. Deploy. Vercel builds the SPA and serves the static `dist/` output.

## Post-deploy wiring

1. Confirm the API's CORS origin matches the exact Vercel production origin. This repository reads `CLIENT_ORIGIN` in `api/src/main.ts`; some deployment notes call this value `FRONTEND_URL`. If you keep the name `FRONTEND_URL` in your environment, mirror the same value into `CLIENT_ORIGIN` because that is the variable the app reads.

   ```text
   CLIENT_ORIGIN=https://water-point-reporter.vercel.app
   ```

   Include `https://` and do not add a trailing slash. The API accepts a comma-separated list, so production and preview origins can be configured together.

2. Redeploy the backend after changing `CLIENT_ORIGIN`.
3. Verify CORS from a terminal:

   ```bash
   curl -i -X POST "https://water-point-reporter.onrender.com/auth/login" \
     -H "Origin: https://water-point-reporter.vercel.app" \
     -H "Content-Type: application/json" \
     -d '{"email":"you@example.com","password":"your-password"}'
   ```

   The response should include `access-control-allow-origin` matching the exact Vercel origin. Then open the deployed frontend and verify login, water-point loading, and direct navigation to `/dashboard` and `/admin/water-points`.

## Issues resolved during deployment

### PrismaClient is not exported at runtime

- **Symptom:** The deployed API failed to start with a runtime error saying `PrismaClient` was not exported or could not be found.
- **Cause:** The Render build step did not run `npx prisma generate`, so the generated Prisma client was missing from the deployment artifact.
- **Fix:** Added `npx prisma generate` to the API's `prebuild` script and the Render build command.

### relation 'User' does not exist on login

- **Symptom:** The API started, but login returned a 500 error and the frontend could not authenticate.
- **Cause:** The Render service was connected to a database that did not have the application's migrations applied, so the tables were missing.
- **Fix:** Point `DATABASE_URL` at the migrated production database and run `npx prisma migrate deploy` in the build command so every deploy applies pending migrations.

### CORS error on login from the deployed frontend

- **Symptom:** The browser blocked login requests from the Vercel site with a CORS error. The API returned `access-control-allow-origin: http://localhost:5173`.
- **Cause:** `CLIENT_ORIGIN` was missing from the running Render service, so the API used its local-development default.
- **Fix:** Set the exact Vercel production origin with `https://` and no trailing slash, then redeploy the backend. The API now parses a comma-separated allowlist so local and preview origins can be added without changing code.

### 404 on refresh for client-side routes

- **Symptom:** Opening `/login`, `/dashboard`, or `/admin/water-points` directly returned a Vercel 404.
- **Cause:** The Vercel project root is `client`, but the SPA rewrite configuration was at the repository root and was not being applied.
- **Fix:** Added the rewrite to `client/vercel.json`, which Vercel reads for the `client` project.

## Rollback

- **Render:** Open the service's **Deploys** tab, select the previous successful deploy, and choose **Redeploy**.
- **Vercel:** Open the project's **Deployments** tab, select the previous deployment, and choose **Promote to Production**.
- **Warning:** Never roll the backend back past a migration unless the database schema is backward-compatible with the older application version.
