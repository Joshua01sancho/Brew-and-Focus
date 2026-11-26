# Security Checklist

This checklist records requirements and future review items from the master directive. Phase 0 findings below are historical; later phase status is recorded in the checklist sections.

## Phase 0 findings (historical snapshot)

- The original repository had no database, API, account, or authorization behavior.
- Static pages reference third-party CDN resources. Their production integrity, availability, and policy configuration have not been assessed.
- The Phase 3 npm audit reports zero known vulnerabilities after updating Prisma's transitive `effect` dependency to its maintainer-patched release.
- No security tests or deployment configuration were found in the audited inventory.

## Foundation and configuration (Phase 1 / 4)

- [x] Select supported Node.js version and compatible dependencies before installation. Prisma 7 tooling is configured for Node 22.18+/24.4+; `.nvmrc` selects Node 24.
- [x] Keep secrets outside source control; provide documented environment variable names and safe examples without real credentials. `.env` is ignored and `.env.example` contains placeholders only.
- [x] Establish environment-specific configuration and secure production defaults. Required database URL and validated port, log level, mode, and CORS origin config are loaded from the local environment.
- [ ] Configure HTTPS at deployment boundary; HTTPS is a deployment-phase item.
- [x] Apply security headers, JSON request size limit, and restrictive explicit CORS origins in the API foundation.
- [x] Centralize errors; responses suppress stack traces and internal implementation details.
- [x] Keep request logs to request ID, method, path, and status; credentials and headers are not serialized.
- [x] Validate JSON body size and return generic errors without stack traces or request payloads.
- [ ] Review CDN strategy, version pinning/integrity where applicable, and content security policy.

## Identity and authorization (Phase 5)

- [x] Hash passwords with bcrypt using 12 rounds and reject values over the bcrypt byte limit; never store plaintext.
- [x] Use database-backed opaque sessions with seven-day expiry, revocation, rotation, HttpOnly/SameSite cookies, and CSRF tokens.
- [x] Provide server-side role-check middleware for customer, staff, and administrator routes; role enforcement for business routes remains pending until those routes exist.
- [ ] Enforce ownership for customer business records as those modules are implemented.
- [x] Prevent privilege escalation in public registration: it can assign only the CUSTOMER role.
- [x] Verify core registration/login/logout, CSRF rejection, password change, one-time reset-token consumption, session revocation, owner scope, and role denial with local API scenarios (2026-11-24).
- [x] Verify core auth flows, CSRF enforcement, token replay rejection, and rate limiting (10 invalid login attempts and 5 recovery requests are throttled on the next request).
- [ ] Verify SMTP recovery email delivery and remaining negative scenarios; mail configuration is not present.
- [x] Apply per-process rate limits to authentication and recovery endpoints. Persistent multi-instance limiting and abuse monitoring remain pending.
- [x] Keep password hashes out of authentication responses and logs.
- [x] Require CSRF tokens for state-changing authenticated auth routes and use explicit credentialed CORS origins.

## Input, data, and business integrity

- [x] Validate and normalize Phase 6 API input server-side; database access uses Prisma queries. Behavioral security verification remains pending.
- [x] Enforce booking availability/conflict checks on the backend and transaction/database boundary.
- [x] Recalculate cart/order prices and totals on the server; reject invalid quantities and unavailable products.
- [ ] Define idempotency and transaction behavior for order/payment operations.
- [ ] Use explicit archival/deletion rules that preserve required order, payment, booking, and audit history.
- [ ] Define retention, privacy access, and deletion procedures for personal data.
- [ ] Protect file upload paths, type/size limits, content inspection, and storage access before implementing images.

## Payment safety (Phase 6)

- [ ] Select and verify a legitimate payment provider and sandbox before real payment claims.
- [ ] Never store raw card numbers, CVVs, or prohibited payment credentials.
- [ ] Verify provider signatures/webhooks and amount/currency/reference before updating payment state.
- [ ] Restrict access to transaction history and define refund/status transitions.
- [x] Clearly label the opt-in `ENABLE_DEV_PAYMENTS` simulator as non-production, and reject the setting when `NODE_ENV=production`.

## Verification and operations (Phases 10–11)

- [ ] Test unauthorized, cross-account, invalid-role, malformed-input, brute-force, and error scenarios.
- [ ] Test booking race/conflict cases and order total integrity.
- [ ] Review dependency vulnerabilities and update strategy.
- [ ] Define secret rotation, backups, recovery, monitoring, incident response, and access controls.
- [ ] Perform security review before release; document findings and remediation.
- [ ] Do not deploy without explicit owner authorization.

## Status

All unchecked items are pending future implementation or review. No item is represented as completed by this Phase 0 document.
