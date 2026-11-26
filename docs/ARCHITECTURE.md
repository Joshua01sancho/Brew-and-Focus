# Brew & Focus Architecture

## Current state

The product is one multi-page Brew & Focus customer website: Home (`index.html`), Workspace (`services.html`), Menu and Contact (`menu.html`), and Account (`login.html`). Pages share Bootstrap styling, a warm beige-and-brown palette, café photography, navigation, and customer workflow code. The menu page cycles through featured photos and renders the API catalog; the workspace page shows API-backed capacity, area, and hourly rates. The local seed provides suggested starter catalog and room data in ZMW, formatted for Zambia. Former framework-specific paths redirect to the home page. Shared imagery lives in root `images/`. Phase 1 adds a dependency-free Node static preview utility under `scripts/`; it is not an API or production server. Phase 2 adds frontend entry modules and the shared fetch client. Phase 3 adds Prisma ORM 7/PostgreSQL schema and migrations; the initial schema and later currency migrations are applied to local development PostgreSQL. Phase 4 adds Express 5 and its API foundation. Phase 5 adds database-backed opaque sessions, CSRF protection, role middleware, rate-limited auth flows, bcrypt password hashing, and SMTP-configurable recovery. Phase 6 adds business APIs against those existing models; representative local scenarios pass, with additional status/edge-case verification outstanding. Provider-backed payment and SMTP recovery configuration remain unavailable.

## Target context

```text
Customer / staff / administrator browser
        │ Bootstrap-styled customer website
        │ HTML + shared customer workflow module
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

- **Customer website:** one Bootstrap-styled HTML entry point at root `index.html`, with shared workflows in `frontend/shared/customer-app.js`. The previous framework-specific paths redirect to this one site. The client is not trusted for authorization, availability, or prices.
- **Express API:** versioned resource endpoints, request validation, authentication/authorization middleware, centralized response/error handling, and business rules.
- **Services:** reusable operations such as booking conflict checks, order pricing, and workflow transitions; keep controllers focused on HTTP translation.
- **Prisma/PostgreSQL:** relational persistence, referential integrity, constraints, and transactions for multi-record and conflict-sensitive operations.
- **Configuration:** environment-specific values and secrets supplied outside source control. Do not select final deployment values or secrets in documentation.

## Proposed concerns

- Authentication choice (server sessions or appropriately implemented JWT) remains open. Authorization must be enforced by the API for customer, staff, and administrator roles.
- The single website needs consistent loading, empty, validation, and error states across each customer workflow.
- Payment integration and uploaded image storage should be behind replaceable service boundaries once providers and operational constraints are chosen.
- Monetary values should use integer minor units or an appropriate decimal representation. Booking conflicts require transactional/database-backed checks.
- Logging must avoid passwords, tokens, and payment-sensitive data. Audit events should be defined for sensitive administrative changes.

## Proposed module/dependency order

Identity and roles → categories/products and workspaces → bookings and cart → orders → payment status integration → enquiries → administration/reporting. The customer website integrates after API contracts stabilize, with incremental integration permitted per completed module.

## Unresolved decisions

Runtime version and package manager; repository layout; session/JWT; email delivery; image storage; payment provider; booking time-zone/capacity rules; deployment and database hosting; privacy/retention requirements; API response envelope and pagination conventions.

The original image assets remain in their original locations. Added local Coffee, Tea, and pastry image collections are referenced by the development product seed and the menu carousel. The Coozy image collection supplies rotating local photos to the workspace cards. The API still stores product image keys and does not implement uploads or managed media storage. The former framework-specific page paths redirect to the single canonical entry point.
