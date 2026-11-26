# Backend boundary

This directory contains the Prisma/PostgreSQL schema and migrations, the Express API, Phase 5 authentication flows, and Phase 6 customer business routes.

Proposed separation for later implementation:

- `src/config/` — validated environment configuration
- `src/routes/` — versioned HTTP route registration
- `src/controllers/` — request/response translation
- `src/services/` — business rules and orchestration
- `src/middleware/` — authentication, authorization, validation, and error handling
- `prisma/` — versioned schema, migrations, and the idempotent built-in-role seed
- `src/routes/v1/` — versioned HTTP route registration
- `src/controllers/` — HTTP handling for health, auth, and customer business endpoints
- `src/services/` — reusable health, authentication, and business operations
- `src/db/` — Prisma client and PostgreSQL adapter
- `src/lib/` — structured logger
- `src/auth/` — opaque session and CSRF token helpers
- `src/validation/` — authentication and business request schemas

Prisma and API dependencies/scripts are managed from the repository root. Keep the static preview utility separate from the API server. Customer frontends use the shared `/api/v1` services; catalog and operational management screens remain future work. Payment records are not real transactions. `ENABLE_DEV_PAYMENTS=true` enables only an explicitly marked, non-production simulation of payment outcomes and refunds; real processing still requires a provider. SMTP must be configured to deliver recovery email. See `docs/DEVELOPMENT_SETUP.md` for local commands.
