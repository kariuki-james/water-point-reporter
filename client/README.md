# Client

React 19 + Vite 8 client for the Water Point Reporter.

See the repository [README](../README.md) for setup and commands.

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

The client runs at `http://localhost:5173` and expects the API at the URL in
`VITE_API_URL` (`http://localhost:3000` by default).

## Current routes

- `/login` — sign in
- `/register` — create an account
- `/dashboard` — protected placeholder for the water-points view

## Tests

```bash
npm run lint
npm run build
npm test
```

Tests use Vitest, jsdom, and React Testing Library.

When deploying the built app, configure the static host to serve `index.html`
for unknown paths so React Router routes work on refresh.
