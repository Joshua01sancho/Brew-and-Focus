# Brew & Focus — Project Audit

**Audit scope:** Phase 0, repository contents visible on 2026-11-23. This is a documentation-only audit. No backend, database, dependency, or source changes were made.

## Executive summary

The repository is a small static HTML/CSS framework exercise. It has a Bootstrap 5 page, a Tailwind CSS services page, five shared image files, a README, and the master engineering directive. It does not currently contain a Node/Express backend, PostgreSQL/Prisma setup, JavaScript source file, package manifest, test suite, central landing page, React project, or the customer, commerce, booking, payment, and administration workflows described by the directive.

## Inventory

| Path | Observed contents | Status |
|---|---|---|
| `bootstrap-demo/index.html` | Bootstrap CDN page titled “Home - Coffee Haven”; header links, hero, story, specials, FAQ accordion, team loading button, script reference | Existing static demo; some referenced behavior/files are absent |
| `tailwind-demo/services.html` | Tailwind CDN services page with four image cards | Existing static demo |
| `images/pastries.jpg`, `images/Live Event.jpg`, `images/cozy workplace.jpg`, `images/coozy.jpeg`, `images/Coffee-Brewing.jpg` | Shared raster image assets | Existing assets; `coozy.jpeg` is not referenced by inspected HTML |
| `README.md` | Lab objectives and descriptions of Bootstrap, Tailwind, and a hosted React demo | Existing overview; not aligned fully with current inventory or Brew & Focus directive |
| `Master Directive.txt` | Product scope, target stack, engineering requirements, phases and workflow | Governing project direction |
| `docs/` | Created for Phase 0 documentation | Documentation only |

No other project files were returned by the repository file inventory. `.git` exists; repository history/status was not modified.

## Existing functionality (confirmed)

- Bootstrap page markup uses Bootstrap 5.3.0 and Font Awesome 6.0.0 CDN stylesheets and the Bootstrap bundle.
- The page includes responsive viewport metadata, Bootstrap grid classes, an FAQ accordion, navigation links, a theme-toggle button, a clock container, and a team-members button/list.
- Tailwind page loads Tailwind from its CDN and presents four service cards, using image assets and responsive grid classes.
- Shared images are stored under root `images/`; relative image paths from the Tailwind page resolve to that directory by the markup’s `../images/...` convention.

These are page structures and presentation elements. The existence of controls does not establish working behavior.

## Missing or unverified behavior

- `bootstrap-demo/index.html` references `../script.js`; no `script.js` exists in the audited inventory. The theme toggle, clock, and team loading behavior therefore have no implementation in this repository.
- Navigation points to `../index.html`, `../services.html`, and `../contact.html`; those root-level targets are absent in the inventory. The Tailwind Services link is `#`; it does not navigate to a separate page.
- No forms, client API, application state, build configuration, package/dependency manifest, server, database schema, migrations, or automated tests are present.
- No real authentication, role enforcement, catalog management, workspace availability, booking, cart, order, payment, enquiry workflow, admin dashboard, or reporting behavior is evidenced.
- The README describes a React demo at `react-demo/` and links to CodeSandbox; that local directory is absent. It also describes a Bootstrap two-column demo that differs from the inspected page’s current content. Treat the external hosted demo as outside this repository and unverified.
- The source pages say “Coffee Haven,” while the master directive names “Brew & Focus.” Branding reconciliation is a product decision for implementation planning; do not silently replace the existing page content in Phase 0.

## Structure and code quality observations

- The project is currently a collection of static pages rather than a shared application architecture. Each framework demo is directly opened as an HTML file.
- Styling is primarily framework utility/component classes, with a small inline theme rule and Tailwind component rule. There are no local CSS or JS files in the inventory.
- CDN dependencies mean rendering depends on network access and the remote versions named in markup. Tailwind’s browser CDN is convenient for a demo; production use should be reviewed during foundation planning.
- The HTML uses semantic landmarks (`header`, `nav`, `main`, `section`, `footer`) and image alternative text on service images. Audit of keyboard behavior, contrast, and full responsive behavior has not been performed.
- Link targets, missing script behavior, HTML validation, and browser rendering have not been runtime-tested. Findings above are based on source and inventory inspection.

## Target architecture recommendation

Preserve the two frontend implementations as independently accessible clients. Introduce a separately organized Node.js/Express REST service and PostgreSQL database through approved later phases, with Prisma as the ORM. Both clients should consume the same versioned `/api/v1` service. Keep configuration in environment variables, validate requests centrally, separate routes/controllers/services/data access, and enforce authentication and role authorization on the server. Exact directory layout, session-vs-JWT choice, hosting, and file-upload storage remain design decisions for Phase 1/feature planning.

## Proposed database scope

The directive’s candidate entities are proposals, not existing tables. See [DATABASE_DESIGN.md](DATABASE_DESIGN.md) for an initial entity map and unresolved choices. No schema or migration has been created.

## Proposed API scope

The directive specifies `/api/v1` and candidate route groups. These are planned interfaces only; no API currently exists. See [API_SPECIFICATION.md](API_SPECIFICATION.md).

## Dependencies, risks, and open decisions

1. **Product scope vs. current baseline:** the full platform is a substantial expansion from static coursework pages. Confirm priority and acceptance criteria module by module after Phase 0.
2. **Frontend entry points and branding:** current root navigation targets are absent and page branding differs from directive. Decide canonical entry points and branding in a planned frontend phase.
3. **Runtime and tooling:** Node version, package manager, PostgreSQL availability, hosting, and environment setup are not specified or evidenced. Verify compatibility before selecting package versions or installing dependencies.
4. **Authentication:** choose secure session or JWT approach, account verification/recovery process, and staff/admin provisioning model.
5. **Bookings:** define workspace inventory, time zone, duration rules, capacity, cancellation cutoffs, and conflict semantics before schema/API implementation.
6. **Payments:** provider and jurisdiction are unspecified. Begin with explicitly labeled sandbox/development handling; never claim real payment processing until provider integration and verification.
7. **Product media:** define upload limits, storage provider, and access controls before implementing image upload.
8. **External CDN dependence:** remote framework/font resources may fail offline and need production strategy.
9. **Data privacy and operations:** retention, backups, audit logging, deployment, monitoring, and applicable privacy obligations need decisions before production.
10. **Security and concurrency:** protect account data and admin actions; booking conflict prevention and server-side price calculation require transactional/database-backed enforcement.

## Phase 0 disposition

The audit and requested documentation set are prepared. Phase 1 has not started. Await project-owner approval before implementation.
