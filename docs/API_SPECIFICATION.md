# Proposed API Specification

## Status and conventions

Phases 4 and 5 implement an Express API foundation under `/api/v1`, including health and authentication endpoints. Phase 6 business endpoints listed below are implemented and representative local scenarios passed; broader role, transition, and edge-case verification remains. HTTPS is expected outside local development. JSON request/response bodies are used.

The canonical root website uses the shared browser `fetch` client in `frontend/shared/api-client.js` and customer workflow module in `frontend/shared/customer-app.js`. Requests include cookies and carry the CSRF token. Former framework-specific HTML paths redirect to the canonical site.

The error envelope and authentication mechanism are established: database-backed opaque sessions, secure cookies, and CSRF tokens. Paginated list routes use `page` and `pageSize` and return `{ items, pagination }`. Do not expose database internals, password hashes, tokens, or payment-sensitive information.

## Implemented foundation endpoints

| Method | Path | Access | Response |
|---|---|---|---|
| GET | `/api/v1/health/live` | Public | `200 { "status": "ok" }`; process liveness only. |
| GET | `/api/v1/health/ready` | Public | `200 { "status": "ready", "checks": { "database": "ok" } }`; checks PostgreSQL via Prisma. Returns 503 with database marked unavailable if the check fails. |
| POST | `/api/v1/auth/register` | Public, rate limited | Accepts `email` and `password`; creates a customer account and session; returns 201 with public user and CSRF token; sets an HttpOnly session cookie. |
| POST | `/api/v1/auth/login` | Public, rate limited | Accepts `email` and `password`; generic 401 for invalid credentials; returns public user and CSRF token; sets session cookie. |
| POST | `/api/v1/auth/logout` | Authenticated + CSRF | Revokes current session, clears cookie, and returns 204. |
| GET | `/api/v1/auth/me` | Authenticated | Returns the current user's public id, email, creation time, and assigned roles. |
| POST | `/api/v1/auth/password/change` | Authenticated + CSRF | Accepts `currentPassword` and `newPassword`; rotates the current session and revokes other sessions. |
| POST | `/api/v1/auth/password/forgot` | Public, rate limited | Accepts email and always returns a generic 202 message. Sends a one-time reset link only when SMTP is configured. |
| POST | `/api/v1/auth/password/reset` | Public token + rate limited | Accepts reset `token` and `newPassword`; invalid/expired token returns generic 400; success revokes all sessions. |

Unknown routes return 404 JSON with an error code and request ID. Invalid JSON returns 400; oversized JSON returns 413. Unexpected errors return a generic 500 response. Request validation middleware is available for later route schemas.

Standard error envelope: `{ "error": { "code": "...", "message": "...", "requestId": "..." } }`. Validation errors may include `details` with field paths and safe messages; request values are not returned.

Sessions use the `bf_session` HttpOnly cookie (seven-day expiry, SameSite Lax, Secure in production). A matching `bf_csrf` cookie is readable by the browser client so it can recover the CSRF token after a page reload. State-changing requests made with an authenticated session require `X-CSRF-Token`; registration/login also return the token in their JSON response. Auth throttles are currently in-memory and are intended for a single API process. Recovery email delivery requires SMTP settings and a configured reset-page URL; neither is configured in this environment yet.

## Phase 6 business endpoints (implementation status: representative scenarios verified)

| Method | Path | Access | Behavior |
|---|---|---|---|
| GET | `/api/v1/categories` | Public | Lists non-archived categories and active product counts. |
| POST/PATCH | `/api/v1/categories`, `/api/v1/categories/:id` | Administrator + CSRF | Create or update/archive categories. |
| GET | `/api/v1/products`, `/api/v1/products/:id` | Public | Search/filter/paginate products and read details. |
| POST/PATCH | `/api/v1/products`, `/api/v1/products/:id` | Administrator + CSRF | Create/update/archive products; price is an integer in currency minor units. Image storage/upload is not implemented. |
| GET | `/api/v1/workspaces` | Public | Lists currently available workspace resources, including `capacity`, optional `areaSquareMeters`, `hourlyRateMinorUnits`, and `currencyCode`. |
| GET | `/api/v1/workspaces/availability?startsAt=...&endsAt=...` | Public | Finds available workspaces for the supplied future interval and returns their capacity and pricing details. |
| POST/PATCH | `/api/v1/workspaces`, `/api/v1/workspaces/:id` | Staff/admin + CSRF | Create/update workspace inventory, capacity, area, hourly rate, and currency. |
| GET/POST | `/api/v1/bookings` | Authenticated customer | Lists own bookings or requests a future interval; database overlap constraint rejects conflicts. |
| PATCH | `/api/v1/bookings/:id/cancel` | Authenticated owner + CSRF | Cancels own pending booking. |
| GET/PATCH | `/api/v1/bookings/manage`, `/api/v1/bookings/:id/status` | Staff/admin; CSRF for update | Lists all bookings or applies an allowed status transition. |
| GET/POST/DELETE | `/api/v1/cart`, `/api/v1/cart/items` | Authenticated customer + CSRF for writes | Reads own cart, adds/updates/removes items, clears cart; server calculates totals. |
| GET/POST | `/api/v1/orders` | Authenticated customer; CSRF for create | Lists own orders or transactionally places an order from current cart prices and snapshots item data. |
| GET/PATCH | `/api/v1/orders/manage`, `/api/v1/orders/:id/status` | Staff/admin; CSRF for update | Lists orders or advances through allowed status transitions. `GET /api/v1/orders/:id` is owner-scoped, with staff/admin access. |
| GET/POST | `/api/v1/orders/:id/payments` | Authenticated order owner; CSRF for create | Creates or lists payment records for the order. Pending development attempts receive a `BF-DEV-` reference when `ENABLE_DEV_PAYMENTS=true`; repeated initiation returns an existing pending attempt. |
| POST | `/api/v1/orders/:orderId/payments/:paymentId/dev-result` | Authenticated order owner + CSRF; development mode only | Simulates `SUCCESSFUL` or `FAILED` for a pending attempt. Returns 501 when disabled and cannot run when `NODE_ENV=production`. |
| POST | `/api/v1/orders/:orderId/payments/:paymentId/dev-refund` | Staff/admin + CSRF; development mode only | Simulates a refund for a successful development payment. No provider funds are moved. |
| POST | `/api/v1/contact` | Public; CSRF if already authenticated | Submits an enquiry with optional account association. |
| GET/PATCH | `/api/v1/contact/manage`, `/api/v1/contact/:id/status` | Staff/admin; CSRF for update | Lists enquiries or changes enquiry status. |

List endpoints return `{ items, pagination }` when paginated. Business validation, ownership, and role rules are implemented in source but remain to be verified against positive and negative API scenarios. Development payment simulation is opt-in and is not real payment functionality; provider integration and image storage remain design dependencies.

## Remaining candidate route groups

| Resource group | Candidate operations | Access intent (proposed) |
|---|---|---|
| `/users` | read/update own profile; administrative user management | Own record; admin operations restricted |
| `/admin` | authorized operational dashboard/management operations | Administrator or explicitly authorized staff |
| `/reports` | date-filtered operational reports | Restricted staff/admin |

## Cross-cutting requirements

- Validate every input on the server; apply authentication and per-resource authorization middleware where needed.
- Use consistent HTTP methods and status codes; document pagination, filtering, sorting, and search limits.
- Return generic authentication failures where appropriate; do not reveal whether credentials or accounts exist unnecessarily.
- Use centralized exception handling and avoid returning stack traces or internal SQL/schema details.
- Booking availability and price/total calculations must be authoritative on the backend. Use transaction/idempotency protections for booking/order/payment operations as applicable.
- Payment webhooks must authenticate/verify provider messages before changing payment state.
- Keep configured frontend origins on an explicit CORS allowlist; production cookie sessions require HTTPS and a compatible same-site deployment arrangement.

## Example contract sketches (illustrative, not implemented)

`POST /api/v1/bookings` might accept a workspace identifier, start/end timestamps, and guest count. The server must authenticate the customer, validate the interval and capacity, check conflicts transactionally, and return the persisted booking/status. Exact field names and response shape remain to be designed.

`POST /api/v1/orders` should derive product prices and totals from persisted catalog data, snapshot line-item pricing, and create the order atomically. Client-supplied totals must not be trusted. Exact payment timing and order status transitions remain open.

## Documentation needed before implementation

For every future endpoint, add method/path, purpose, access policy, request schema, response examples, validation rules, status/error cases, pagination behavior, and relevant tests. Include provider callback contracts separately once a provider is chosen.
