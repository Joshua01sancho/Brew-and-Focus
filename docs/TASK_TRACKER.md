# Engineering Task Tracker

Statuses follow the master directive: NOT STARTED, PLANNED, IN PROGRESS, IMPLEMENTED, TESTING, BLOCKED, COMPLETED. A task is not COMPLETED until its acceptance criteria are met. This tracker is the status source for milestones; update it as work is approved and performed.

## Milestones

| ID | Milestone | Status | Dependency / acceptance evidence |
|---|---|---|---|
| M0 | Phase 0 repository audit and engineering documentation | IMPLEMENTED | Inventory and seven docs prepared; no source/backend/schema changes. Owner review is pending before Phase 1. |
| M1 | Project foundation | COMPLETED | Owner approved Phase 1. Both static preview commands returned the expected HTML and served an image asset successfully; ignore rules and setup/backend-boundary docs are in place. |
| M2 | Frontend structure and API clients | COMPLETED | Added root entry point, aligned navigation, preserved original page/assets paths, and prepared shared fetch client modules for both frontends. No backend calls are made. |
| M3 | PostgreSQL/Prisma foundation | COMPLETED | Initial migration applied to local `brew_focus_dev`; database connection verified; idempotent seed created the three required role records. |
| M4 | Express API foundation | COMPLETED | Express 5 API, validated config, CORS/security middleware, JSON request validation support, structured request logging, error handling, and database-backed readiness checks implemented and smoke-verified. |
| M5 | Authentication and authorization | NOT STARTED | Depends on M3/M4; ownership and role tests pass. |
| M6 | Core modules | NOT STARTED | Depends on M5; complete each ordered module before its dependent module. |
| M7 | Both frontend integrations | NOT STARTED | Depends on stable APIs; equivalent workflows use same backend. |
| M8 | Administration | NOT STARTED | Depends on core modules and role controls; real backend data. |
| M9 | Reports and analytics | NOT STARTED | Depends on reliable history and agreed financial definitions. |
| M10 | QA and production preparation | NOT STARTED | Depends on implementation; tests, security review, operations runbook. |

## Phase 0 task register

| Task | Status | Notes |
|---|---|---|
| Inventory repository files and structure | COMPLETED | Static inventory recorded in `PROJECT_AUDIT.md`. |
| Inspect directive, README, and existing HTML pages | COMPLETED | Confirmed findings and discrepancies documented. |
| Assess links, scripts, assets, framework dependencies | COMPLETED | Source-level assessment only; no runtime/browser validation claimed. |
| Document proposed architecture, database, API, risks, roadmap | COMPLETED | Proposals clearly distinguished from existing functionality. |
| Create security checklist and lifecycle tracker | COMPLETED | Phase 1+ items remain not started. |
| Begin Phase 1 | COMPLETED | Owner approved Phase 1; limited foundation changes only. |

## Phase 1 task register

| Task | Status | Notes |
|---|---|---|
| Check available Node.js/npm runtime | COMPLETED | Environment reports Node.js 26.13.1 and npm 11.20.0; Prisma-supported project range is Node 22.12+/24.x, with `.nvmrc` selecting 24. |
| Add repository ignore rules | IMPLEMENTED | `.gitignore` excludes dependencies, local environment files, generated output, logs, and editor/OS files. |
| Add dependency-free local preview commands | IMPLEMENTED | `npm run dev:bootstrap` and `npm run dev:tailwind` use a loopback-only static server. Verification pending. |
| Document setup and backend boundary | IMPLEMENTED | `docs/DEVELOPMENT_SETUP.md` and `backend/README.md`; no API or database created. |
| Verify both local preview commands | COMPLETED | Bootstrap page and `images/pastries.jpg` returned HTTP 200; Tailwind page and URL-encoded `images/cozy workplace.jpg` returned HTTP 200. |

## Phase 2 task register

| Task | Status | Notes |
|---|---|---|
| Add central project landing page | IMPLEMENTED | Root `index.html` links both independent demos. |
| Align framework demo navigation | IMPLEMENTED | Each page links to landing page and both framework pages; dead Contact/Services targets were removed from demo navigation. |
| Preserve shared assets and original demo paths | COMPLETED | No existing demo or image moved or removed. |
| Add shared API client and frontend entry modules | IMPLEMENTED | Shared JSON fetch wrapper plus per-framework export modules; backend is not present and no endpoint calls are made. |
| Enable module MIME type in local preview server | IMPLEMENTED | `.mjs` and `.js` served with JavaScript content types. |
| Verify landing page, navigation, modules and image paths | COMPLETED | Local preview returned HTTP 200 for `/`, both framework pages, all three API modules, and representative shared images. JavaScript modules use the correct content type. |

## Phase 3 task register

| Task | Status | Notes |
|---|---|---|
| Add Prisma/PostgreSQL dependencies and scripts | COMPLETED | Prisma ORM 7.10.1, PostgreSQL adapter/driver, dotenv, TypeScript 5.9.3, and Prisma CLI scripts added; no unnecessary test packages. |
| Define Prisma data model from directive entities | IMPLEMENTED | Models cover required candidate entities; profile field details remain deferred. Assumptions are listed in `DATABASE_DESIGN.md`. |
| Validate schema and generate Prisma Client | COMPLETED | `db:validate` and `db:generate` succeeded using a dummy local URL; no database connection was attempted. |
| Create versioned initial migration and DB constraints | IMPLEMENTED | SQL generated from schema, with checks and a GiST exclusion constraint for active overlapping workspace bookings. Migration not applied. |
| Add repeatable development role seed | COMPLETED | Seed upserted CUSTOMER, STAFF, and ADMINISTRATOR. It uses Node's built-in TypeScript stripping after `tsx` hit a Windows user-info error. |
| Apply migration and verify PostgreSQL connectivity | COMPLETED | `prisma migrate deploy` applied `20261123230000_initial`; a direct PostgreSQL query confirmed connectivity and the applied migration record. |
| Audit installed dependencies | COMPLETED | npm reports zero known vulnerabilities after applying the patched Effect 3.22.1 transitive version. |

## Phase 4 task register

| Task | Status | Notes |
|---|---|---|
| Initialize Express API and versioned routing | COMPLETED | API runs on loopback port 3000 by default; routes mount under `/api/v1`. |
| Validate environment configuration | COMPLETED | Zod validates database URL, mode, port, log level, and explicit CORS origins. |
| Configure security, CORS, JSON parsing, and request logging | COMPLETED | Helmet, explicit CORS allowlist, 100 KB JSON limit, request IDs, and structured logs without request headers. |
| Add request validation and centralized error handling | COMPLETED | Zod-compatible validation middleware plus consistent JSON errors for validation, malformed/large bodies, CORS denial, not found, and unexpected errors. |
| Add liveness and readiness routes | COMPLETED | Live and database-backed ready routes return expected responses against local PostgreSQL. |
| Verify API smoke behavior | COMPLETED | Live/ready returned 200; readiness reported database OK; allowed CORS returned the configured origin; denied CORS returned 403; invalid JSON returned 400; unknown route returned 404. |

## Active blockers and decisions

- No active Phase 3 blocker. The local development migration and built-in role seed are applied. The local connection string remains in ignored `.env` and must not be committed.
- No active Phase 4 blocker. Business routes, authentication, authorization, and rate limiting remain scheduled for later phases.
- **Open planning decisions:** production branding (existing pages retain “Coffee Haven”), database hosting, auth mode, workspace/time-zone rules, payment provider, image storage, deployment and privacy requirements. See the audit and design docs.

## Update protocol

For each task, record owner/workstream, status, dependencies, acceptance evidence, blockers, and date when implementation begins/completes. Never mark a feature completed based only on source creation; record relevant verification and documentation. Keep this tracker aligned with the roadmap and actual repository state.
