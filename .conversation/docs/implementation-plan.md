# ExpenseX — Audit and Implementation Plan

## Repository audit

The repository is currently empty apart from the attached product brief and Replit
workspace metadata. There is no existing application architecture, source code,
build configuration, database schema, dependency manifest, test suite, or reusable
feature implementation to preserve.

## Recommended architecture

Use a small monorepo with two deployable parts:

- `backend/`: Java 21, Spring Boot, Spring Web, Spring Data JPA, Bean Validation,
  Flyway, PostgreSQL, and BigDecimal for money.
- `frontend/`: React, TypeScript, Vite, Tailwind CSS, TanStack Query, and a small
  charting library.
- `docker-compose.yml`: local PostgreSQL only; no bank or external financial
  integrations.

The backend remains a modular monolith:

`Controller -> Application Service -> Repository`

Financial calculations and intelligence live in separate pure service packages so
they can be tested without HTTP or database fixtures:

- `finance`: salary cycles, balances, budgets, safe-to-spend
- `analytics`: aggregations, comparisons, trends, anomalies
- `intelligence`: categorization, recurring detection, recommendations
- `transactions`, `categories`, `accounts`, `imports`, `settings`: persistence
  and application workflows

Do not introduce microservices, an event bus, an LLM, bank APIs, authentication, or
multi-user abstractions in the initial version.

## Risks and decisions

1. **Money correctness:** persist amounts as PostgreSQL `numeric(19,4)` and Java
   `BigDecimal`; never use floating point for financial values.
2. **Salary cycles:** calculate the active cycle from the configured salary day,
   including month-length and end-of-month handling. Store dates in the user's
   configured timezone.
3. **Transfers:** exclude transfers from income and expense totals while retaining
   both sides for account movement.
4. **Recurring commitments:** only confirmed recurring expenses affect
   safe-to-spend; detected-but-unconfirmed patterns remain suggestions.
5. **Explainability:** every recommendation and anomaly stores structured evidence
   (JSON) alongside its human-readable message.
6. **CSV safety:** imports use a preview/confirmation workflow and a deterministic
   fingerprint for duplicate detection. No rows are inserted before confirmation.
7. **Scope control:** custom categories, export/delete, and responsive UX are
   included; optional AI is explicitly deferred until deterministic intelligence
   is proven.

## Database schema

### `transactions`

`id`, `transaction_date`, `amount`, `type` (`INCOME|EXPENSE|TRANSFER`), `merchant`,
`description`, `category_id`, `account_id`, `payment_method`, `notes`, `source`,
`fingerprint`, `created_at`, `updated_at`

Indexes: transaction date, type/date, category/date, account/date, fingerprint.
Amount is positive; type supplies the financial direction.

### `categories`

`id`, `name`, `parent_id`, `icon`, `active`, `system_defined`, `created_at`.

Seed Indian personal-finance categories and subcategories. Merchant rules reference
category IDs rather than category names.

### `accounts`

`id`, `name`, `type` (`BANK|CASH|WALLET|CREDIT_CARD`), `opening_balance`,
`active`, `created_at`.

### `budgets`

`id`, `category_id`, `amount`, `period_start`, `period_end`, `created_at`,
`updated_at`. Enforce positive amount and non-overlapping active budget periods for
the same category.

### `recurring_expenses`

`id`, `merchant`, `amount`, `frequency`, `interval_days`, `next_expected_date`,
`category_id`, `confidence`, `confirmed`, `active`, `evidence`, `created_at`,
`updated_at`.

### `recommendations`

`id`, `type`, `severity`, `title`, `description`, `evidence`, `action`,
`dismissed`, `dedupe_key`, `created_at`.

### `user_settings`

Single-row settings record: `id`, `salary_amount`, `salary_day`, `planned_savings`,
`currency`, `timezone`, `created_at`, `updated_at`.

Merchant categorization rules are kept as a versioned seed/configuration concern in
the first milestone and promoted to a `merchant_rules` table when the UI for
editing rules is added.

## API contracts

All responses use DTOs; entities never cross the controller boundary. Errors use a
consistent problem response with `code`, `message`, and optional `fieldErrors`.

- `GET /api/transactions` — paginated list with `from`, `to`, `categoryId`,
  `accountId`, `type`, `search`, `sort`, and `page`/`size`
- `POST /api/transactions` — create validated income, expense, or transfer
- `GET|PUT|DELETE /api/transactions/{id}` — retrieve, edit, or delete
- `GET|POST /api/categories`, `PUT|DELETE /api/categories/{id}`
- `GET|POST /api/accounts`, `PUT|DELETE /api/accounts/{id}`
- `GET /api/dashboard?date=...` — cycle summary, safe-to-spend, recent activity,
  recurring commitments, anomalies, and top recommendations
- `GET /api/analytics/summary`, `/categories`, `/trends`,
  `/comparisons`, `/merchants`, `/anomalies`
- `GET /api/recommendations`, `POST /api/recommendations/{id}/dismiss`
- `GET|POST|PUT /api/recurring`, `POST /api/recurring/{id}/confirm`,
  `POST /api/recurring/{id}/reject`
- `GET|POST|PUT /api/budgets`
- `GET|PUT /api/settings`
- `POST /api/import/csv/preview`, `POST /api/import/csv/confirm`
- `GET /api/export` and `DELETE /api/data`

## Frontend routes and components

- `/` — Dashboard: cycle summary, safe-to-spend hero, focused insight cards,
  category spend, recent transactions, upcoming commitments
- `/transactions` — searchable/filterable table and mobile list
- `/transactions/new` — fast transaction form plus quick-add parser
- `/analytics` — trend, category, comparison, fixed/discretionary, merchant,
  largest-expense, and anomaly views
- `/recommendations` — prioritized, explainable, dismissible insights
- `/recurring` — detected patterns and confirmation workflow
- `/budgets` — budget setup and progress
- `/settings` — salary cycle, savings target, currency/timezone, export/delete

Shared components: app shell/navigation, amount display, date range picker,
transaction form, category selector, summary card, chart card, insight card,
empty/error/loading states, import wizard, confirmation dialog.

## Intelligence architecture

1. Normalize merchant text deterministically.
2. Apply explicit user-learned mapping.
3. Apply seeded keyword rules with confidence.
4. Fall back to `Other` with an explanation.
5. Parse quick-add using amount extraction plus merchant/type rules.
6. Detect duplicates using normalized date, amount, type, merchant, and account.
7. Detect recurring patterns from merchant, amount tolerance, and date intervals.
8. Compute analytics from queried facts.
9. Generate bounded anomalies using minimum sample sizes and practical thresholds.
10. Generate deduplicated, priority-ranked recommendations from typed rules.

The recommendation engine consumes an analytics snapshot and returns facts plus
evidence; it is not allowed to perform hidden calculations or invent values.

## Incremental milestones

### Milestone 1 — foundation and core tracker

Scaffold both apps, database migrations, seed categories/accounts/transactions,
transaction CRUD, dashboard summaries, basic analytics, responsive shell, and
financial unit/integration tests.

### Milestone 2 — intelligence

Add rule categorization, quick-add, CSV preview/confirmation, duplicate detection,
recurring detection, budgets, salary-cycle calculations, safe-to-spend, what
changed, and basic anomaly detection.

### Milestone 3 — recommendations and hardening

Add recommendation generation/UI, dismissal and deduplication, export/delete,
validation/error states, accessibility polish, and full regression coverage.

### Milestone 4 — optional AI

Only after the deterministic system is stable: optional local/configured
natural-language explanations using backend-produced facts.

## First implementation slice

Initialize the monorepo and local database configuration, then implement the
backend domain/migration skeleton and frontend app shell. The first vertical slice
will be transaction CRUD plus a dashboard balance summary, with tests before adding
intelligence features.