# Development Setup

## Current prerequisites

- Node.js 22.12+ or 24.x for the project toolchain; `.nvmrc` selects the supported Node 24 line. The environment used here has Node.js 26.13.1 and npm 11.20.0. Prisma commands were validated with that runtime, but Prisma's published v7 system requirements do not list Node 26 as supported. Use Node 24 for continued Prisma work.
- Internet access to load Bootstrap, Font Awesome, and Tailwind CDN assets referenced by the existing HTML.

The HTML demos can still be opened directly in a browser. For consistent relative image paths, run them from the repository root with the commands below.

## Preview the Bootstrap page

```powershell
npm run dev:bootstrap
```

Open `http://127.0.0.1:4173/bootstrap-demo/index.html`.

## Preview the Tailwind page

```powershell
npm run dev:tailwind
```

Open `http://127.0.0.1:4173/tailwind-demo/services.html`.

Stop either preview with Ctrl+C. The static server binds to loopback only, serves files beneath the repository root, and reads `PORT` if a different local port is needed. It is a development preview utility, not an Express API or production server.

## Dependencies and environment

No npm packages are required or installed for the current project scripts. There are no application environment variables or secrets to configure yet. Do not put credentials in source control; future environment variable names and `.env.example` values should be added when actual services are selected.

## Backend status

The Phase 3 foundation includes Prisma ORM 7, the PostgreSQL driver adapter, a schema, migration scripts, and an idempotent roles seed. No Express API exists.

## PostgreSQL and Prisma

1. Install/start PostgreSQL and create a development database named `brew_focus_dev` (or choose another local name).
2. Copy `.env.example` to `.env` and replace the connection placeholders locally. Never commit `.env`.
3. From the repository root, run `npm run db:validate` and `npm run db:generate`.
4. Against a disposable development database, run `npm run db:migrate:dev` to apply/create migrations, then `npm run db:seed` to insert the built-in role records. The seed uses Node's built-in TypeScript stripping and does not require a separate TypeScript runner.
5. For an already reviewed migration in a deployment environment, use `npm run db:migrate:deploy`; do not run development migration commands against production.

PostgreSQL 18.7 is installed and accepting connections on `127.0.0.1:5432`. The local `.env` is configured and ignored by Git. The initial migration has been applied to `brew_focus_dev`, the built-in role seed has run, and connectivity has been verified. Keep the local connection string private and do not commit `.env`.
