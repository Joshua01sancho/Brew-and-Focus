# Engineering Task Tracker

Statuses follow the master directive: NOT STARTED, PLANNED, IN PROGRESS, IMPLEMENTED, TESTING, BLOCKED, COMPLETED. A task is not COMPLETED until its acceptance criteria are met. This tracker is the status source for milestones; update it as work is approved and performed.

## Milestones

| ID | Milestone | Status | Dependency / acceptance evidence |
|---|---|---|---|
| M0 | Phase 0 repository audit and engineering documentation | IMPLEMENTED | Inventory and seven docs prepared; no source/backend/schema changes. Owner review is pending before Phase 1. |
| M1 | Project foundation | COMPLETED | Owner approved Phase 1. Both static preview commands returned the expected HTML and served an image asset successfully; ignore rules and setup/backend-boundary docs are in place. |
| M2 | Frontend structure and API clients | COMPLETED | Added root entry point, aligned navigation, preserved image assets, and prepared shared fetch client modules. No backend calls were made in Phase 2. |
| M3 | PostgreSQL/Prisma foundation | COMPLETED | Workspace pricing and ZMW currency migrations applied to local `brew_focus_dev`; idempotent development seed creates three roles, 25 suggested menu products, and six sample spaces with ZMW prices. Database readiness verified. |
| M4 | Express API foundation | COMPLETED | Express 5 API, validated config, CORS/security middleware, JSON request validation support, structured request logging, error handling, and database-backed readiness checks implemented and smoke-verified. |
| M5 | Authentication and authorization | IN PROGRESS | Session-backed customer auth, password hashing/change, role/CSRF middleware, rate limits, and reset-token persistence are implemented. SMTP delivery is unconfigured and auth-flow security verification remains. |
| M6 | Core modules | IN PROGRESS | Category, product, workspace, booking, cart, order, payment tracking, and enquiry APIs are implemented against existing models. An opt-in non-production payment simulator now covers success/failure/refund status development; module verification and real provider integration remain. |
| M7 | Single website integration and UX polish | TESTING | The canonical Bootstrap-styled site now has Home, Workspace, Menu/Contact, and Account pages. Current local verification: API live/ready, 25 products across four categories, six ZMW-priced workspaces, canonical pages/shared assets and representative photos return HTTP 200, and shared JS syntax checks. Browser-level journey and responsive visual review remains before acceptance. |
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
| Add dependency-free local preview commands | IMPLEMENTED | `npm run dev` serves the canonical root website through the loopback-only static server. |
| Document setup and backend boundary | IMPLEMENTED | `docs/DEVELOPMENT_SETUP.md` and `backend/README.md`; no API or database created. |
| Verify the local website preview | COMPLETED | Original framework pages were reachable during initial foundation work; current paths are consolidated to the root website. |

## Phase 2 task register

| Task | Status | Notes |
|---|---|---|
| Add central project landing page | IMPLEMENTED | Root `index.html` is now the canonical customer website; old build paths redirect to root. |
| Align framework demo navigation | IMPLEMENTED | The root website has a single consistent navigation; former page paths redirect to root. |
| Preserve shared assets and original demo paths | COMPLETED | No existing demo or image moved or removed. |
| Add shared API client and frontend entry modules | IMPLEMENTED | Shared JSON fetch wrapper plus per-framework export modules; backend is not present and no endpoint calls are made. |
| Enable module MIME type in local preview server | IMPLEMENTED | `.mjs` and `.js` served with JavaScript content types. |
| Verify landing page, navigation, modules and image paths | COMPLETED | Initial local preview returned HTTP 200 for `/`, both original framework page paths, API modules, and representative images. These paths have since been consolidated to the canonical website. |

## Phase 3 task register

| Task | Status | Notes |
|---|---|---|
| Add Prisma/PostgreSQL dependencies and scripts | COMPLETED | Prisma ORM 7.10.1, PostgreSQL adapter/driver, dotenv, TypeScript 5.9.3, and Prisma CLI scripts added; no unnecessary test packages. |
| Define Prisma data model from directive entities | IMPLEMENTED | Models cover required candidate entities; workspace area, hourly-rate, and currency fields were added for the requested room display. Profile field details remain deferred. |
| Validate schema and generate Prisma Client | COMPLETED | `db:validate` and `db:generate` succeeded using a dummy local URL; no database connection was attempted. |
| Create versioned initial migration and DB constraints | COMPLETED | Initial schema and workspace pricing migration are applied. SQL has area/rate checks plus the GiST exclusion constraint for active overlapping workspace bookings. |
| Add repeatable development catalog/workspace seed | COMPLETED | Seeds roles, 25 suggested menu products in four categories, and six sample rooms with ZMW prices; no demo customer accounts. Refuses to run with `NODE_ENV=production`. |
| Apply migrations and verify PostgreSQL connectivity | COMPLETED | `prisma migrate deploy` applied `20261123230000_initial`, auth persistence, and `20261124150000_workspace_area_and_hourly_pricing`; database readiness returns 200. |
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

## Phase 5 task register

| Task | Status | Notes |
|---|---|---|
| Add session and password reset persistence | COMPLETED | Added `Session` and `PasswordResetToken` models and applied migration `20261124100000_auth_sessions_and_password_reset`. Secrets are stored only as SHA-256 hashes. |
| Implement customer registration and login | IMPLEMENTED | bcrypt password hashing, normalized email, generic login failures, CUSTOMER-only role assignment, and opaque session cookie. |
| Implement logout, current user, and password change | IMPLEMENTED | Logout revokes the DB session; password changes rotate current session and revoke all previous sessions. |
| Implement roles, CSRF, and auth rate limiting | IMPLEMENTED | Role middleware, per-process rate limiters, credentialed explicit-origin CORS, and session CSRF token checks. |
| Implement password recovery API | IMPLEMENTED | Generic 202 request and expiring single-use token flow are implemented; reset email only sends when SMTP and reset URL settings are present. |
| Configure and verify recovery email delivery | BLOCKED | No SMTP provider/credentials or reset page URL configured. Keep these in local `.env` when available. |
| Verify authentication/security scenarios | TESTING | On 2026-11-24, 23 temporary local API checks passed across registration, login, logout, CSRF rejection, password change, one-time reset-token consumption/replay rejection, session revocation, role denial, booking conflict, cart/order pricing, pending payment, enquiry submission, and owner-scoped history. Separate rate-limit checks returned 429 after 10 invalid login attempts and after 5 recovery requests. SMTP delivery and broader negative cases remain unverified. Temporary DB fixtures and the temporary verification script were removed. |

## Phase 6 task register

| Task | Status | Notes |
|---|---|---|
| Categories and products API | IMPLEMENTED | Public browse/search/filter and administrator create/update/archive support. No product image upload is implemented because storage has not been selected. |
| Workspaces and bookings API | IMPLEMENTED | Public workspace and interval availability reads include capacity, area, hourly rates, and currency; seeded rates use ZMW. Authenticated customer booking/list/cancel and staff/admin booking queue/status transitions are implemented. Database exclusion constraint remains the final overlap guard. |
| Add workspace area, hourly rates, and currency | COMPLETED | Added `areaSquareMeters`, `hourlyRateMinorUnits`, and `currencyCode` to workspace records and public API responses; migration applied to local development database. |
| Shopping cart API | IMPLEMENTED | Authenticated per-user cart; server reads current product prices and enforces availability and quantity limits. |
| Order API | IMPLEMENTED | Orders are created transactionally from current cart/catalog data, snapshot item names/prices, enforce one currency, and clear the cart. Staff/admin status transitions are constrained. |
| Payment tracking API | IMPLEMENTED | Initiates idempotent pending records, generates `BF-DEV-` references when development simulation is enabled, and lists transaction history. Owner-only development outcomes can simulate success/failure; staff/admin can simulate refunds. Configuration rejects enabling this mode in production. No provider is connected, and simulated outcomes do not represent real payment processing. |
| Customer enquiry API | IMPLEMENTED | Public submission with optional account association; staff/admin list and status updates. |
| Seed starter menu and room inventory | COMPLETED | Development database contains 25 suggested products in four categories and six sample workspaces. Seed uses ZMW and creates no demo user accounts. |
| Show room size and hourly rate | IMPLEMENTED | Workspace and availability responses include square metres, capacity, minor-unit hourly rate, and currency; UI formats amounts using the Zambia locale and ZMW currency. |
| Switch catalog and workspace prices to ZMW | COMPLETED | Applied migration `20261124170000_switch_catalog_currency_to_zmw`, updated the seed and new-workspace default, and formatted monetary values with the Zambia locale. Local seed and API checks confirm all 25 products and six workspaces return `ZMW`; historical order/payment currency snapshots remain unchanged. |
| Verify Phase 6 module scenarios | TESTING | Earlier temporary local API checks passed representative public reads, customer authorization, workspace availability, booking conflict rejection, cart totals, order snapshots, pending payment creation, enquiry submission, and own-order access. New payment simulation routes have not been exercised; staff/admin transitions, full validation matrix, race behavior, image storage, and provider processing remain unverified. |

## Phase 7 task register

| Task | Status | Notes |
|---|---|---|
| Consolidate and polish the customer website | IMPLEMENTED | The canonical site is split into Home, Workspace, Menu/Contact, and Account pages. The menu has a timed, manually navigable photo carousel and live product cards; workspace cards show API-backed area, capacity, and hourly rate. |
| Connect category image collections to menu and carousel | IMPLEMENTED | Seed now assigns local Coffee_Splash, Tea_Splash, and Patries_Splash photos to matching catalog categories. Nested `images/` paths are accepted by the frontend renderer; carousel slides use one image from each collection. Re-seeded local dev data; API returns 25 products and 22 category images. Original photo files were left unchanged. |
| Connect Coozy image collection to workspace cards | IMPLEMENTED | Workspace cards cycle through the ten local photos in `images/Coozy/`; image alt text names each reservation space and a fallback uses the prior cozy workspace photo. Original photo files were left unchanged. |
| Add left-side menu and workspace shortcuts | IMPLEMENTED | Added accessible Coffee, Pastries, Tea, All menu, and Workspace controls beside the catalog. Category controls filter the live API catalog and scroll it into view; Workspace links to the dedicated services/booking page. The left rail becomes a compact responsive row/grid at tablet and mobile widths. |
| Separate account management from checkout | IMPLEMENTED | Signed-in customers see a Manage details link near the top-left of the Account page. It opens a separate bottom section with account email and password update controls; cart and Place order remain together in their own panel. |
| Implement equivalent customer journeys | IMPLEMENTED | Auth/recovery/password change, menu search/filter, cart/order history, workspace availability/booking, enquiries, and the opt-in non-production payment simulation call the shared `/api/v1` API. Real payments require a provider. |
| Provide loading, empty, error, and success states | IMPLEMENTED | Shared renderer uses live status regions and safe text nodes for server-provided content. |
| Verify frontend journeys on the canonical website | TESTING | On 2026-11-25, local API live/ready returned `ok`/`ready`; category/product/workspace reads returned four categories, 25 products, and six workspaces, all currency `ZMW`. Home, Workspace, Menu/Contact, Account, shared CSS/JS, and representative Coffee_Splash/Coozy photos returned HTTP 200. `node --check frontend/shared/customer-app.js` and `git diff --check` passed (Git reported only existing LF/CRLF conversion warnings). Direct browser carousel/category/cart/booking interaction and responsive visual review remain pending. |

## Active blockers and decisions

- No active Phase 3 blocker. The local development migration and built-in role seed are applied. The local connection string remains in ignored `.env` and must not be committed.
- No active Phase 4 blocker. Its API foundation and readiness checks are complete.
- **Phase 5 remaining:** configure SMTP and the reset-page URL to verify email delivery, then complete remaining negative security scenarios before marking M5 complete. The owner authorized Phase 6 to proceed before Phase 5 closeout.
- **Phase 6 remaining:** complete role/status and edge-case verification, then decide on a payment provider before claiming payment processing. Development simulation is opt-in and remains clearly separate from real payment processing.
- **Open planning decisions:** database hosting, workspace/time-zone rules, payment provider, image storage, deployment and privacy requirements. Brew & Focus now has one multi-page Bootstrap-styled website; previous framework-specific paths redirect to Home. Suggested starter menu and workspace prices now use ZMW and should be reviewed by the owner before production. See the audit and design docs.

## Update protocol

For each task, record owner/workstream, status, dependencies, acceptance evidence, blockers, and date when implementation begins/completes. Never mark a feature completed based only on source creation; record relevant verification and documentation. Keep this tracker aligned with the roadmap and actual repository state.
