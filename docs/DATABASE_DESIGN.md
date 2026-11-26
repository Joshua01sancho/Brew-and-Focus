# Proposed Database Design

## Status

Phase 3 added the PostgreSQL Prisma schema and initial migration. Phase 5 added server-side session and password-reset-token records. Later migrations add workspace area, hourly rate, and currency fields, then switch the catalog and workspace currency to Zambian Kwacha (ZMW). The repeatable development seed creates the three roles, 25 suggested menu items across four categories, and six sample workspaces in ZMW; confirm and adjust suggested business details and prices before production use. The schema choices below implement directive entities and minimal auth persistence required for revocable sessions and single-use recovery tokens.

## Candidate entities

| Candidate entity | Purpose | Relationships / notes |
|---|---|---|
| User | Authentication identity and account status | Owns profile, carts, bookings, orders, and enquiries as applicable. Password hash only; never expose it through APIs. |
| Role / UserRole | Customer, staff, administrator assignments | Decide whether one role per user or multiple assignments are required. Enforce least privilege. |
| CustomerProfile | Customer-specific details separate from credentials | Optional until profile fields and privacy needs are defined. |
| Category | Menu grouping | One category may classify many products. |
| Product | Menu item, description, price, availability, archive state | Category relation; historical order price belongs on order item. |
| ProductImage | Product media metadata/reference | Storage provider and upload policy undecided; avoid storing arbitrary filesystem paths as public trust. |
| Workspace | Reservable space/resource, guest capacity, optional area in square metres, hourly rate in currency minor units, currency, and availability. The seeded rooms and prices are development starter data. |
| Booking | User, workspace, requested interval, guests, status | Conflict-safe interval rules, time zone, cancellation and status transitions to be specified. |
| Cart / CartItem | User cart and product quantities | Recalculate prices and totals server-side. Cart persistence policy TBD. |
| Order / OrderItem | Submitted order and immutable purchased item snapshots | Preserve item name/price/quantity at purchase time; use transaction for creation. |
| Payment | Provider reference, amount, status, timestamps | No raw card number, CVV, or prohibited credentials. Provider and refund capabilities TBD. |
| ContactMessage | Customer enquiry and workflow status | Decide whether sender must be an account holder and retention policy. |
| AuditLog | Sensitive administrative/security-relevant actions | Define event scope and retention; do not log secrets. |
| Session | Revocable authenticated session with hashed session and CSRF tokens | Cascades on user deletion; stores expiry and creation times. |
| PasswordResetToken | Single-use password recovery token hash and expiry | Cascades on user deletion; raw tokens are never stored. SMTP delivery is configurable separately. |

All implemented models use candidate entities listed in the directive. `CustomerProfile` remains deferred because its fields are unspecified; profile information is not invented as a separate table. External image storage is represented by a storage key only; no storage provider is chosen.

## Relationship outline (proposed)

```text
User ──< UserRole >── Role
User ── 0..1 CustomerProfile
Category ──< Product ──< ProductImage
User ──< Booking >── Workspace
User ── 0..1 Cart ──< CartItem >── Product
User ──< Order ──< OrderItem
Order ──< Payment (cardinality/provider workflow to confirm)
User? ──< ContactMessage
User? ──< AuditLog (actor; nullability/retention to decide)
User ──< Session
User ──< PasswordResetToken
```

## Implemented design choices for review

- IDs are PostgreSQL UUIDs. Email is unique. A user has an active flag and password-hash column; no account is seeded.
- Role names are the three required roles. A join table supports multiple assignments; whether users can hold multiple roles remains a policy decision.
- Booking timestamps use PostgreSQL `timestamptz`; intervals use half-open semantics `[start, end)`. The migration adds an exclusion constraint for active `PENDING` and `CONFIRMED` reservations on the same workspace, treating each workspace as one reservable unit at a time. This matches the no-double-booking requirement; capacity is a guest limit, not shared concurrent seating.
- Product/order/payment amounts use integer minor units and ISO-style three-character currency codes. Workspace hourly rates use the same minor-unit and currency convention. Products include availability, featured, and archived flags as required by the directive. Currency policy and mixed-currency handling remain decisions for order service rules.
- Orders preserve product name, unit price, quantity, and currency snapshots. Historical rows are retained by restrictive relations or nullable product references where appropriate.
- The development seed is idempotent and refuses to run with `NODE_ENV=production`. It creates roles plus the initial suggested menu and room inventory; it creates no demo customer accounts. Seeded prices use ZMW minor units and require owner review before publishing as real business prices. The currency migration updates catalog and workspace records only; historical order/payment currency snapshots are preserved.

## Design recommendations for later approval

- Use generated primary keys appropriate to the chosen PostgreSQL conventions; define foreign keys and deletion behavior explicitly.
- Prefer archival/status fields for products and users where historical orders or audit records must remain valid. Avoid cascading deletion of financial or booking history.
- Add indexes only for demonstrated access patterns: user ownership, status, booking resource/time, product category/availability, order date/status, and search requirements.
- Enforce unique email normalization and any provider reference/idempotency constraints once rules are approved.
- Use database transactions for order creation and booking operations. Prevent overlapping active bookings at the persistence boundary using an approved PostgreSQL strategy (for example, exclusion constraints where suitable) plus service-level checks.
- Store money as integer minor units or PostgreSQL decimal with explicit currency; never use binary floating-point for financial totals.
- Keep payment references and provider status only; outsource card handling to a compliant provider.
- Review the initial versioned migration before applying it to any non-disposable database. Seed data must remain controlled and non-production by default.
- The workspace-overlap exclusion constraint is custom SQL and is not expressible in the Prisma model; preserve and review it when creating future migrations.
- Session and reset-token rows store SHA-256 hashes of random 32-byte secrets. Session rows have a seven-day expiry; reset tokens expire after 30 minutes and are consumed once. These are implementation defaults to review if product policy changes.
- Customer registration always grants only the `CUSTOMER` role. Staff and administrator assignments are never accepted from public registration input.

## Open questions

Role multiplicity; profile fields; product variants/options; image storage; workspace/room pricing policy and currency; booking duration/time zone and whether a workspace is a whole reservable unit; cart guest/auth policy; order fulfillment/payment timing; currency/tax rules; enquiry identity and retention; audit retention and privacy obligations. Current migration assumes a workspace is reserved as one unit, in UTC-compatible instants, and holds at most one active overlapping booking.
