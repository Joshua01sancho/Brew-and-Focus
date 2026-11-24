# Backend foundation boundary

This directory holds the planned backend boundary and the Phase 3 Prisma/PostgreSQL schema and initial migration. No Express app or API has been created.

Proposed separation for later implementation:

- `src/config/` — validated environment configuration
- `src/routes/` — versioned HTTP route registration
- `src/controllers/` — request/response translation
- `src/services/` — business rules and orchestration
- `src/middleware/` — authentication, authorization, validation, and error handling
- `prisma/` — versioned schema, migrations, and the idempotent built-in-role seed

Prisma dependencies and database scripts are currently managed from the repository root. Keep the static preview utility separate from the future API server. See `docs/DEVELOPMENT_SETUP.md` for database setup commands and the current local database limitation.
