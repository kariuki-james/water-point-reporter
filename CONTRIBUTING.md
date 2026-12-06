# Contributing to Water Point Reporter

Water Point Reporter is a web application for tracking the operational status of community water points (boreholes, wells, and springs) in Kenya. Community members submit reports on whether a water point is working or broken, and the app calculates a confidence score based on report recency and volume. Administrators manage the directory of water points. The project is built with NestJS, Prisma 7, PostgreSQL, and a React + Vite frontend, and is aligned with UN Sustainable Development Goal 6: Clean Water and Sanitation.

---

## 1. Branching Strategy

`main` is always deployable. **Never push directly to `main`.** Every change goes through a short-lived feature branch and a Pull Request.

### Branch naming

Use one of these prefixes, followed by a short kebab-case description:

| Prefix   | Use for                                  | Example                      |
| -------- | ---------------------------------------- | ---------------------------- |
| `feat/`  | New functionality                        | `feat/water-points-crud`     |
| `fix/`   | Bug fixes                                | `fix/login-redirect`         |
| `chore/` | Tooling, deps, config (no app behaviour) | `chore/upgrade-prisma`       |
| `docs/`  | Documentation only                       | `docs/deployment-notes`      |
| `test/`  | Adding or fixing tests                   | `test/confidence-score-unit` |

Keep branches **short-lived** — aim to merge within 1–2 days of opening them. A long-lived branch is a merge conflict waiting to happen.

---

## 2. Pull Requests

Every branch reaches `main` through a Pull Request (PR).

### Before opening a PR

- [ ] `npm run build` passes in `api/` (and `client/` if you touched it)
- [ ] `npm run test` and `npm run test:e2e` pass in `api/`
- [ ] `npx prisma generate` has been run if the schema changed
- [ ] No `.env` files, `node_modules/`, or generated Prisma client is staged

### PR rules

- **Keep PRs small and focused on one thing.** A 40-file PR is effectively unreviewable. If you find yourself doing two unrelated things, split them.
- **Link the issue** in the description with `Closes #<number>`. This auto-closes the issue on merge and moves the board card to Done.
- **Self-review before merging.** Open the _Files changed_ tab and read your own diff as if you were a teammate. This is where you catch the bug you stopped seeing after staring at your own code.
- **Squash-merge** is the default. Write a clear merge commit message.

### Reviews

- At least **one approving review** is required before merge (enforced by branch protection on `main`).
- Reviewers should look for: correctness against the API contract, missing Guards or role checks, edge cases, and test coverage of risky logic.
- Do not rubber-stamp. If you don't understand a change, ask a question in the PR thread.

---

## 3. Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(optional scope): <short summary>
```

| Type       | When to use                             |
| ---------- | --------------------------------------- |
| `feat`     | A new feature                           |
| `fix`      | A bug fix                               |
| `test`     | Adding or correcting tests              |
| `docs`     | Documentation only                      |
| `chore`    | Build, deps, config — no app behaviour  |
| `refactor` | Code change that neither fixes nor adds |

Examples:

```
feat(auth): add RolesGuard and 403 e2e test
fix(prisma): pass PrismaPg adapter in PrismaService
docs(readme): add live deployment URLs
```

Keep the summary under ~72 characters. Use the body to explain _why_, not _what_ (the diff already shows what).

---

## 4. Database & Prisma Rules

This project uses **Prisma ORM 7**. Two rules are non-negotiable:

1. **After any schema change, run both commands:**

   ```bash
   npx prisma migrate dev --name <descriptive-name>
   npx prisma generate
   ```

   `migrate dev` no longer runs `generate` automatically in Prisma 7. If you skip `generate`, your editor and your app will not see the new models.

2. **The generated client is not committed.** It lives at `api/src/generated/prisma/` and is listed in `.gitignore`. Run `npx prisma generate` after cloning and after every schema change.

### Migration naming

Use a short, lowercase, kebab-case description: `add-water-points`, `add-report-index`, `make-note-optional`.

Never edit an existing migration file that has already been merged to `main`. Create a new migration instead.

---

## 5. Testing Expectations

- **Unit tests** (`api/src/**/*.spec.ts`) — pure logic with a mocked `PrismaService`. Fast, no database. Use these for the confidence score algorithm and staleness calculations.
- **E2E tests** (`api/test/*.e2e-spec.ts`) — full HTTP request through the real app. Use these for anything involving Guards, roles, validation, or the request lifecycle.

Prioritise the riskiest logic:

- Can a `COMMUNITY` user reach an `ADMIN`-only route? (403 expected)
- Does an invalid report status get rejected? (400 expected)
- Does the confidence score handle stale and missing reports correctly?

A PR that adds behaviour without a test for the risky part will be asked to add one.

---

## 6. Environment & Secrets

- Never commit `.env`. Only `.env.example` is committed.
- Required variables:
  - `api/.env`: `DATABASE_URL`, `JWT_SECRET`
  - `client/.env`: `VITE_API_URL`
- Optional API variables: `PORT` (defaults to `3000`) and `CLIENT_ORIGIN` (a comma-separated allowlist, defaults to `http://localhost:5173`).
- If you add a new environment variable, add it to the relevant `.env.example` and document it in `README.md`.

---

## 7. Deployment Checklist

- [ ] `npx prisma generate` runs during the build (via `prebuild` or the Render build command)
- [ ] `npx prisma migrate deploy` runs before `node dist/main.js` — **never** `migrate dev` against production
- [ ] `VITE_API_URL` points at the live backend
- [ ] CORS `origin` allows the live frontend URL
- [ ] Full click-through of every user flow on the live site

---

## 8. Code Style

- TypeScript strict mode is on. Do not use `any` without a comment explaining why.
- Use NestJS conventions: one module per feature, DTOs with `class-validator`, services for logic, controllers for HTTP only.
- Keep Prisma queries in services, not controllers.
- Run the linter before opening a PR: `npm run lint`.

---

## 9. Reporting Issues

Open a GitHub Issue with:

- **What you expected** to happen
- **What actually happened**
- Steps to reproduce
- Screenshots or error logs if relevant

Label it `bug` or `enhancement`.

---

## 10. Questions

If anything in this document is unclear, open an Issue labelled `question`. A written answer helps the next person too.
