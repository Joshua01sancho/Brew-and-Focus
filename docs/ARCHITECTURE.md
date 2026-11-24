# Proposed Architecture

## Current state

The repository contains a root landing page, a Bootstrap page in `bootstrap-demo/`, and a Tailwind services page in `tailwind-demo/`. Both framework pages remain independently accessible and load framework resources from CDNs. Shared images live in root `images/`. Phase 1 adds a dependency-free Node static preview utility under `scripts/`; it is not an API or production server. Phase 2 adds a reusable browser fetch client and per-frontend entry modules. Phase 3 adds Prisma ORM 7/PostgreSQL schema and migrations; the initial migration and built-in roles are applied to local development PostgreSQL. Phase 4 adds Express 5, environment validation, security and CORS middleware, structured request logging, centralized errors, request validation support, and liveness/readiness endpoints. Business APIs remain planned.

## Target context

```text
Customer / staff / administrator browser
        ├── Bootstrap client (independently accessible)
        └── Tailwind client (independently accessible)
                    │ HTTPS + JSON, same-origin or configured CORS
                    ▼
          Express REST API, /api/v1
          routes → middleware → controllers → services
                                      │
                                      ▼
                         Prisma data access layer
                                      │
                                      ▼
                              PostgreSQL
```

External integrations (payment provider, email, media storage) are future boundaries and are not selected or implemented.

## Responsibilities and boundaries

- **Bootstrap and Tailwind clients:** independently rendered interfaces, client-side interaction and user feedback. They must call the same backend contracts and must not be trusted for authorization, booking availability, or prices.
- **Express API:** versioned resource endpoints, request validation, authentication/authorization middleware, centralized response/error handling, and business rules.
- **Services:** reusable operations such as booking conflict checks, order pricing, and workflow transitions; keep controllers focused on HTTP translation.
- **Prisma/PostgreSQL:** relational persistence, referential integrity, constraints, and transactions for multi-record and conflict-sensitive operations.
- **Configuration:** environment-specific values and secrets supplied outside source control. Do not select final deployment values or secrets in documentation.

## Proposed concerns

- Authentication choice (server sessions or appropriately implemented JWT) remains open. Authorization must be enforced by the API for customer, staff, and administrator roles.
- Both clients need consistent loading, empty, validation, and error states, while visual presentation may differ.
- Payment integration and uploaded image storage should be behind replaceable service boundaries once providers and operational constraints are chosen.
- Monetary values should use integer minor units or an appropriate decimal representation. Booking conflicts require transactional/database-backed checks.
- Logging must avoid passwords, tokens, and payment-sensitive data. Audit events should be defined for sensitive administrative changes.

## Proposed module/dependency order

Identity and roles → categories/products and workspaces → bookings and cart → orders → payment status integration → enquiries → administration/reporting. Both frontend clients integrate after API contracts stabilize, with incremental integration permitted per completed module.

## Unresolved decisions

Runtime version and package manager; repository layout; session/JWT; email delivery; image storage; payment provider; booking time-zone/capacity rules; deployment and database hosting; privacy/retention requirements; API response envelope and pagination conventions.

Existing demo files and assets remain in their original locations; Phase 2 adds entry-point and frontend foundation files without moving them.
