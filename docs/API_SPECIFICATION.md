# Proposed API Specification

## Status and conventions

Phase 4 implements an Express API foundation under `/api/v1`. Only health endpoints are currently implemented; business endpoint groups below remain planned. HTTPS is expected outside local development. JSON request/response bodies are used.

Phase 2 adds a shared browser `fetch` client in `frontend/shared/api-client.js`, with Bootstrap and Tailwind entry modules. It provides JSON request helpers and an `ApiError`; it does not call endpoints automatically, authenticate users, or imply that a server exists.

The error envelope and foundation status codes are established below. Pagination conventions and the authentication mechanism remain to be settled with their respective modules. Do not expose database internals, password hashes, tokens, or payment-sensitive information.

## Implemented foundation endpoints

| Method | Path | Access | Response |
|---|---|---|---|
| GET | `/api/v1/health/live` | Public | `200 { "status": "ok" }`; process liveness only. |
| GET | `/api/v1/health/ready` | Public | `200 { "status": "ready", "checks": { "database": "ok" } }`; checks PostgreSQL via Prisma. Returns 503 with database marked unavailable if the check fails. |

Unknown routes return 404 JSON with an error code and request ID. Invalid JSON returns 400; oversized JSON returns 413. Unexpected errors return a generic 500 response. Request validation middleware is available for later route schemas.

Standard error envelope: `{ "error": { "code": "...", "message": "...", "requestId": "..." } }`. Validation errors may include `details` with field paths and safe messages; request values are not returned.

## Candidate route groups

| Resource group | Candidate operations | Access intent (proposed) |
|---|---|---|
| `/auth` | register, login, logout, password change/recovery | Public for registration/login/recovery request; authenticated for logout/change; throttled |
| `/users` | read/update own profile; administrative user management | Own record; admin operations restricted |
| `/categories` | list; administrative create/update/archive | Public read; staff/admin write as approved |
| `/products` | list/search/filter/detail; administrative create/update/archive | Public read; staff/admin write as approved |
| `/workspaces` | list options and availability; administrative availability management | Public read subject to rules; staff/admin write |
| `/bookings` | create, list own, view own, cancel eligible; administrative review/status | Authenticated customer; staff/admin management |
| `/cart` | read, add/remove/update items, clear | Authenticated owner; quantities/prices validated server-side |
| `/orders` | place order, list/view own, status tracking; staff processing | Customer owner; staff/admin processing |
| `/payments` | initiate, check status, provider callback/webhook | Authenticated flow plus verified provider callbacks; design pending |
| `/contact` | submit enquiry; administration list/respond/status/archive | Public/customer submission; staff/admin management |
| `/admin` | authorized operational dashboard/management operations | Administrator or explicitly authorized staff |
| `/reports` | date-filtered operational reports | Restricted staff/admin |

## Cross-cutting requirements

- Validate every input on the server; apply authentication and per-resource authorization middleware where needed.
- Use consistent HTTP methods and status codes; document pagination, filtering, sorting, and search limits.
- Return generic authentication failures where appropriate; do not reveal whether credentials or accounts exist unnecessarily.
- Use centralized exception handling and avoid returning stack traces or internal SQL/schema details.
- Booking availability and price/total calculations must be authoritative on the backend. Use transaction/idempotency protections for booking/order/payment operations as applicable.
- Payment webhooks must authenticate/verify provider messages before changing payment state.
- Define CORS allowlist and secure cookie policy only after client origins and authentication mode are selected.

## Example contract sketches (illustrative, not implemented)

`POST /api/v1/bookings` might accept a workspace identifier, start/end timestamps, and guest count. The server must authenticate the customer, validate the interval and capacity, check conflicts transactionally, and return the persisted booking/status. Exact field names and response shape remain to be designed.

`POST /api/v1/orders` should derive product prices and totals from persisted catalog data, snapshot line-item pricing, and create the order atomically. Client-supplied totals must not be trusted. Exact payment timing and order status transitions remain open.

## Documentation needed before implementation

For every selected endpoint, add method/path, purpose, access policy, request schema, response examples, validation rules, status/error cases, pagination behavior, and relevant tests. Include provider callback contracts separately once a provider is chosen.
