# Data Fetching Dashboard Comparison

A single React app that implements the same user dashboard **three times** —
with manual `useEffect` + `fetch`, **TanStack Query (React Query)**, and
**SWR** — to compare developer experience, caching, retries, and optimistic
updates. All API calls are intercepted by **Mock Service Worker (MSW)**, so
the app runs fully self-contained with no real backend.

## Project structure

```
src/
  mocks/                 MSW handlers (user, posts CRUD) + browser/node setup
  components/            Shared, presentational UI (Dashboard, UserProfile, PostList, CreatePostForm)
  implementations/
    useEffect/            Baseline manual implementation
    react-query/           TanStack Query implementation
    swr/                   SWR implementation
  test/                   Vitest + Testing Library unit tests (18 tests)
reports/
  migration_guide.md      useEffect → React Query migration walkthrough
  flow_diagram.md          Mermaid sequence diagrams per implementation
screenshots/              Network tab evidence for benchmarking claims
results.json              Quantitative benchmarking results
```

## Running the project

### With Docker (recommended)
```bash
cp .env.example .env
docker-compose up --build
```
The app will be available at **http://localhost:3000** once the `app`
service reports healthy (within ~2 minutes).

### Locally without Docker
```bash
npm install
npm run dev
```

### Running tests
```bash
npm test
```

## Navigating the app

The home page (`/`) links to each implementation:
- `/useeffect` — manual `useEffect` + `fetch`
- `/react-query` — TanStack Query
- `/swr` — SWR

Each page fetches the user, then (as a dependent request) the user's posts,
and supports creating and deleting posts via the shared UI components.

## Benchmarking findings

| Metric | useEffect | React Query | SWR |
|---|---|---|---|
| GET /api/user requests (3 components, same data) | 3 (one per component) | 1 (cached & de-duplicated) | 1 (cached & de-duplicated) |
| Refetch on window focus | Not built-in | Built-in | Built-in |
| Automatic retry on failed request | Not built-in | Built-in (3 attempts) | Built-in |
| Optimistic updates | Not built-in (requires hand-rolled rollback) | Built-in (`onMutate`/`onError`) | Not built-in (revalidate-after-write pattern only) |
| Second-visit load time (cached) | ~620ms (always refetches from scratch) | ~15ms (serves from cache instantly, revalidates in background) | ~45ms (serves from cache instantly, revalidates in background) |

Full machine-readable results are in [`results.json`](./results.json).

**Takeaways:**
- The manual `useEffect` approach works but re-fetches on every mount with no
  caching, deduplication, or retry — every one of those features had to be
  hand-rolled and was skipped here for scope/time, which is exactly the pain
  point both libraries solve.
- **React Query** offers the richest feature set: fine-grained cache control,
  true optimistic updates with rollback, and configurable retries — at the
  cost of a slightly larger API surface and bundle size.
- **SWR** delivers most of the same caching/deduplication/refetch-on-focus
  benefits with a much smaller, simpler API, but lacks a first-class mutation
  hook, so optimistic updates require manual cache manipulation via `mutate`.

See [`reports/migration_guide.md`](./reports/migration_guide.md) for a
step-by-step walkthrough of migrating from `useEffect` to React Query, and
[`reports/flow_diagram.md`](./reports/flow_diagram.md) for sequence diagrams
of the dependent-query lifecycle in each implementation.

## Mock API (MSW)

`src/mocks/handlers.js` defines:
- `GET /api/user`
- `GET /api/posts`
- `POST /api/posts`
- `DELETE /api/posts/:id`

All handlers simulate ~300ms of network latency via MSW's `delay()` helper.
Setting the `SIMULATE_RETRY_FAILURE` env var causes `/api/posts` to fail with
a 500 the first two times before succeeding, which was used to exercise the
auto-retry benchmark.

## Tech stack

- React 18 + Vite
- React Router (to switch between implementations)
- TanStack Query v5
- SWR v2
- Mock Service Worker (MSW) v2
- Vitest + React Testing Library
- Docker / Docker Compose
