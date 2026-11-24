# Development Setup

## Current prerequisites

- Node.js 22.18+ or 24.4+ for the project toolchain; `.nvmrc` selects the supported Node 24 line. The environment used here has Node.js 26.13.1 and npm 11.20.0. Prisma commands were validated with that runtime, but Prisma's published v7 system requirements do not list Node 26 as supported. Use Node 24 for continued Prisma work.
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

The static preview commands have no npm package dependencies. The API and Prisma foundation use the dependencies in `package.json`. The local `.env` holds database credentials and stays git-ignored; `.env.example` lists safe placeholders and non-secret API settings.

## Backend status

The foundation includes Prisma ORM 7, a PostgreSQL schema and applied migration, plus an Express 5 API shell. The API has no customer/business routes or authentication yet.

## API foundation

Start the API in development mode with `npm run api:dev`, or without file watching with `npm run api:start`. It listens on `http://127.0.0.1:3000` by default. Check liveness at `http://127.0.0.1:3000/api/v1/health/live` and database readiness at `http://127.0.0.1:3000/api/v1/health/ready`. `API_PORT`, `LOG_LEVEL`, `NODE_ENV`, and `CORS_ORIGINS` are configurable in `.env`; allowed origins are comma-separated and must be explicit. The current defaults allow the local static previews on ports/hosts documented in `.env.example`.

## PostgreSQL and Prisma

1. Install/start PostgreSQL and create a development database named `brew_focus_dev` (or choose another local name).
2. Copy `.env.example` to `.env` and replace the connection placeholders locally. Never commit `.env`.
3. From the repository root, run `npm run db:validate` and `npm run db:generate`.
4. Against a disposable development database, run `npm run db:migrate:dev` to apply/create migrations, then `npm run db:seed` to insert the built-in role records. The seed uses Node's built-in TypeScript stripping and does not require a separate TypeScript runner.
5. For an already reviewed migration in a deployment environment, use `npm run db:migrate:deploy`; do not run development migration commands against production.

PostgreSQL 18.7 is installed and accepting connections on `127.0.0.1:5432`. The local `.env` is configured and ignored by Git. The initial migration has been applied to `brew_focus_dev`, the built-in role seed has run, and connectivity has been verified. Keep the local connection string private and do not commit `.env`.
