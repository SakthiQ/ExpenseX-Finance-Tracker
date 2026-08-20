---
name: ExpenseX architecture decisions
description: Durable choices for the personal finance app's first implementation.
---

ExpenseX stays a single-user, privacy-first modular app: deterministic financial
logic and explainable evidence come before optional AI or external integrations.

**Why:** The product brief explicitly prioritizes correctness, explainability,
maintainability, and avoiding fintech/platform complexity.

**How to apply:** New features should use the existing OpenAPI/Express/PostgreSQL
path, keep financial calculations deterministic, and avoid adding auth, bank APIs,
telemetry, or multi-user abstractions unless the user changes scope.