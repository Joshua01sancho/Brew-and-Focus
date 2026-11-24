# Security Checklist

This checklist records requirements and future review items from the master directive. It does not assert that security controls are currently implemented. The repository currently has no backend or authentication system in the audited inventory.

## Phase 0 findings

- Phase 3 adds a PostgreSQL schema, applies its initial migration to local development, and seeds only the required role records. No account, session, API, payment, or authorization behavior is implemented.
- Static pages reference third-party CDN resources. Their production integrity, availability, and policy configuration have not been assessed.
- The Phase 3 npm audit reports zero known vulnerabilities after updating Prisma's transitive `effect` dependency to its maintainer-patched release.
- No security tests or deployment configuration were found in the audited inventory.

## Foundation and configuration (Phase 1 / 4)

- [x] Select supported Node.js version and compatible dependencies before installation. Prisma 7 tooling is pinned to the documented Node 22.12+/24.x range; `.nvmrc` selects Node 24.
- [ ] Keep secrets outside source control; provide documented environment variable names and safe examples without real credentials.
- [x] Establish environment-specific configuration and secure production defaults. Required database URL and validated port, log level, mode, and CORS origin config are loaded from the local environment.
- [ ] Configure HTTPS at deployment boundary; HTTPS is a deployment-phase item.
- [x] Apply security headers, JSON request size limit, and restrictive explicit CORS origins in the API foundation.
- [x] Centralize errors; responses suppress stack traces and internal implementation details.
- [x] Keep request logs to request ID, method, path, and status; credentials and headers are not serialized.
- [x] Validate JSON body size and return generic errors without stack traces or request payloads.
- [ ] Review CDN strategy, version pinning/integrity where applicable, and content security policy.

## Identity and authorization (Phase 5)

- [ ] Hash passwords with bcrypt or Argon2 using appropriate parameters; never store plaintext.
- [ ] Choose session or JWT architecture and document expiry, revocation, rotation, cookie/storage, and CSRF protections as applicable.
- [ ] Enforce customer, staff, and administrator authorization on every protected server route.
- [ ] Enforce record ownership so customers can only access their own protected data.
- [ ] Prevent privilege escalation and restrict staff/admin provisioning.
- [ ] Validate login, registration, password change, and recovery flows; avoid account enumeration.
- [ ] Rate-limit authentication and recovery endpoints; monitor abuse.
- [ ] Never return password hashes or unnecessary sensitive profile fields.

## Input, data, and business integrity

- [ ] Validate and normalize all input server-side; use safe database access through ORM parameterization.
- [ ] Enforce booking availability/conflict checks on the backend and transaction/database boundary.
- [ ] Recalculate cart/order prices and totals on the server; reject invalid quantities and unavailable products.
- [ ] Define idempotency and transaction behavior for order/payment operations.
- [ ] Use explicit archival/deletion rules that preserve required order, payment, booking, and audit history.
- [ ] Define retention, privacy access, and deletion procedures for personal data.
- [ ] Protect file upload paths, type/size limits, content inspection, and storage access before implementing images.

## Payment safety (Phase 6)

- [ ] Select and verify a legitimate payment provider and sandbox before real payment claims.
- [ ] Never store raw card numbers, CVVs, or prohibited payment credentials.
- [ ] Verify provider signatures/webhooks and amount/currency/reference before updating payment state.
- [ ] Restrict access to transaction history and define refund/status transitions.
- [ ] Clearly label any development payment mode as non-production.

## Verification and operations (Phases 10–11)

- [ ] Test unauthorized, cross-account, invalid-role, malformed-input, brute-force, and error scenarios.
- [ ] Test booking race/conflict cases and order total integrity.
- [ ] Review dependency vulnerabilities and update strategy.
- [ ] Define secret rotation, backups, recovery, monitoring, incident response, and access controls.
- [ ] Perform security review before release; document findings and remediation.
- [ ] Do not deploy without explicit owner authorization.

## Status

All unchecked items are pending future implementation or review. No item is represented as completed by this Phase 0 document.
