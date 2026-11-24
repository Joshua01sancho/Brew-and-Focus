# Implementation Roadmap

This roadmap follows `Master Directive.txt`. Everything after Phase 0 is proposed and awaits approval. Sequence may be refined as requirements are confirmed. Dependencies and acceptance criteria below are planning targets, not completed work.

| Phase | Work and dependencies | Acceptance criteria |
|---|---|---|
| 0 — Repository audit | Inspect current files, frameworks, assets, missing links/behavior, target scope, risks. Create requested engineering docs. | Audit reflects actual inventory; existing static work is preserved; no backend/schema/source work; owner reviews and approves next phase. **Documentation prepared.** |
| 1 — Project foundation | After approval: agree runtime/package manager and target layout; establish backend/frontend configuration and environment handling; document setup; preserve current demos. Depends on runtime and hosting decisions. | Both existing demos remain accessible; documented local setup is reproducible; secrets are not committed; foundation checks pass. **Foundation prepared; see TASK_TRACKER.md for verification/status.** |
| 2 — Frontend restructuring | After foundation: resolve entry points/branding; preserve Bootstrap and Tailwind independently; consolidate or explicitly share assets; add API clients and reusable UI utilities. | Each client is independently accessible, responsive, and has shared user journeys and API contract; existing assets are retained. **Foundation completed; see TASK_TRACKER.md.** |
| 3 — Database foundation | Confirm entities and rules; configure PostgreSQL/Prisma; approved schema, versioned migrations, controlled seed data. Depends on database decision and domain requirements. | Migrations apply cleanly to a fresh database; relations/constraints documented; seed data is identified as development-only. **Initial migration applied and connectivity verified against local development PostgreSQL.** |
| 4 — Backend foundation | Express app, `/api/v1`, middleware, validation, centralized errors, logging, health endpoint. Depends on Phase 1 and database foundation for data-backed routes. | Health endpoint and error/validation behavior documented and verified; environment config is safe. **Foundation completed; see TASK_TRACKER.md.** |
| 5 — Authentication and security | Registration/login/logout/password flows; roles and protected routes; rate limiting and secure configuration. Depends on backend foundation and user/role schema. | Role and ownership rules pass positive/negative tests; sensitive fields never appear in public responses; security checklist reviewed. |
| 6 — Core business modules | In order: categories/products → workspaces/bookings → cart → orders → payments → enquiries. Each depends on auth/backend and relevant schema. | Each module meets its own validation, authorization, persistence, error, API documentation, and test criteria before dependent module begins. Booking conflicts and authoritative price calculations are server/database enforced. |
| 7 — Frontend integration | Connect both clients to same APIs; implement loading, empty, error, validation, confirmation states. Depends on stable API contracts and core modules. | Equivalent required user journeys work in both clients against the same backend records. |
| 8 — Administration | Customer/staff, catalog, booking, order, payment, enquiry, dashboard/report views. Depends on role controls and relevant modules. | Authorized staff/admin workflows use live backend data, with pagination/filtering where needed; unauthorized access is rejected. |
| 9 — Reporting | Sales, products, orders, bookings, customers, payments with date periods. Depends on reliable historical data and definitions. | Report periods and monetary calculations are defined and verified; financial values use integer minor units or decimal types. |
| 10 — Quality assurance | Unit, API integration, end-to-end, security, responsive, regression, database integrity testing across both clients. Depends on feature implementation. | Required suites pass; regressions and known limitations are recorded; no feature marked complete without its definition of done. |
| 11 — Deployment preparation | Production configuration, migrations, backup/recovery, logging/monitoring, deployment runbook and security review. Depends on production decisions and QA. | Runbook and recovery procedures are reviewed; secrets/config are environment-specific; deployment only with explicit authorization. |

## Cross-phase dependencies

- Runtime, package manager, database hosting, deployment target, product branding/entry points, and data-retention decisions are currently unknown.
- Authentication precedes protected customer/admin functionality.
- Categories precede products; products and workspace rules precede commerce and booking flows; orders precede payments and reporting.
- Both frontend clients depend on stable API contracts and must share the same backend and data.
- Booking integrity depends on confirmed time/capacity rules and transactional database enforcement.

## Risks and controls

- Scope is much larger than the existing static demo; deliver in reviewable modules and keep the tracker current.
- Avoid a frontend-only simulation of business-critical behavior. Validate permissions, availability, and totals on the server.
- Avoid locking decisions about payment, session/JWT, storage, or hosting before requirements and compatibility are checked.
- Preserve existing pages and assets; any structural changes belong to approved implementation phases.

## Phase 1 implementation boundary

The current foundation adds only local static preview commands, ignore rules, setup documentation, and a documented future backend boundary. Backend APIs, database configuration, schema, migrations, and business functionality remain outside Phase 1.

## Phase 2 implementation boundary

The root landing page and both existing frontend pages are reachable through aligned navigation. Shared API client modules are ready for future feature imports, but do not issue requests yet because the API is not implemented. The existing “Coffee Haven” copy is preserved pending a branding decision.

## Phase 4 implementation boundary

The API shell is implemented and smoke-verified, including health routes and database readiness. Business endpoints, authentication, and role authorization remain later phases.
