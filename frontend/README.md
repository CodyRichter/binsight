# Frontend

A React app, designed for a phone first. Vite builds it into static files
that the backend serves. It uses Mantine for its components and TanStack
Query for data from the backend.

## Run it

Start the [backend](../backend/README.md), then from `frontend/`:

```bash
npm run dev
```

Open http://localhost:5173. Vite passes `/api` and `/mcp` on to the backend.

## Where things are

- `src/routes.tsx`: every page's address
- `src/pages/`: one short file per page, which only arranges components
- `src/features/`: each feature's components and data hooks
- `src/components/`: components more than one feature uses
- `src/lib/api/`: the only code that calls the backend
- `src/lib/theme/`: colors, type and spacing
- `service-worker/`: the page shown when Binsight can't be reached
- `e2e/`: browser tests

## Tests

```bash
npm test                              # unit tests
npm run e2e -- e2e/search.spec.ts     # browser tests, one file
npm run e2e:container                 # all of them, against the container image
```

The browser tests start their own backend with an empty home, and can run
beside `npm run dev`. The first time, install their browser with
`npx playwright install chromium`. The container tests need Docker.
