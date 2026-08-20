# ExpenseX

ExpenseX is a privacy-first personal finance dashboard for understanding spending, salary cycles, and safe-to-spend money.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind CSS + generated React Query hooks

## Where things live

- `artifacts/expensex/src/` — routed frontend and shared finance UI
- `artifacts/api-server/src/routes/expensex.ts` — dashboard and transaction API
- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `lib/db/src/schema/expensex.ts` — PostgreSQL schema
- `docs/implementation-plan.md` — product architecture and milestone plan

## Architecture decisions

- Keep the app single-user and local-first; no auth, bank integrations, or external financial data.
- Use deterministic dashboard calculations and seeded merchant-like sample data before adding optional AI.
- Store money in PostgreSQL numeric columns and convert to numbers only at API presentation boundaries.
- Use the shared Express API server and generated OpenAPI hooks rather than adding a second backend.

## Product

ExpenseX currently supports a dashboard, transaction CRUD, search/filtering, category and account lookups, salary-cycle summaries, safe-to-spend guidance, spending breakdowns, explainable insights, analytics, recurring review, budgets, settings, export, and local preference management.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
