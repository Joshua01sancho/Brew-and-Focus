# Backend foundation boundary

This directory contains the Phase 3 Prisma/PostgreSQL schema and initial migration, plus the Phase 4 Express API foundation.

Proposed separation for later implementation:

- `src/config/` — validated environment configuration
- `src/routes/` — versioned HTTP route registration
- `src/controllers/` — request/response translation
- `src/services/` — business rules and orchestration
- `src/middleware/` — authentication, authorization, validation, and error handling
- `prisma/` — versioned schema, migrations, and the idempotent built-in-role seed
- `src/routes/v1/` — versioned HTTP route registration
- `src/controllers/` — HTTP handling for foundation endpoints
- `src/services/` — reusable service operations such as database readiness
- `src/db/` — Prisma client and PostgreSQL adapter
- `src/lib/` — structured logger

Prisma and API dependencies/scripts are managed from the repository root. Keep the static preview utility separate from the API server. See `docs/DEVELOPMENT_SETUP.md` for database and API commands. Business modules and authentication are not implemented yet.
