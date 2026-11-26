# Development Setup

## Current prerequisites

- Node.js 22.18+ or 24.4+ for the project toolchain; `.nvmrc` selects the supported Node 24 line. The environment used here has Node.js 26.13.1 and npm 11.20.0. Prisma commands were validated with that runtime, but Prisma's published v7 system requirements do not list Node 26 as supported. Use Node 24 for continued Prisma work.
- Internet access to load the Bootstrap CSS CDN asset referenced by the customer website.

Run the single customer website from the repository root:

```powershell
npm run dev
```

Open `http://127.0.0.1:4173/`. Stop the website with Ctrl+C. The static server binds to loopback only, serves files beneath the repository root, and reads `PORT` if a different local port is needed. It is a development preview utility, not an Express API or production server. The old `bootstrap-demo/` and `tailwind-demo/` customer page paths redirect to the root website.

## Dependencies and environment

The static preview commands have no npm package dependencies. The API and Prisma foundation use the dependencies in `package.json`. The local `.env` holds database credentials and stays git-ignored; `.env.example` lists safe placeholders and non-secret API settings.

## Backend status

The foundation includes Prisma ORM 7, an applied PostgreSQL schema, and an Express 5 API. Customer authentication and Phase 6 business routes are available; representative local API scenarios have passed. The single Bootstrap customer website uses the shared customer workflow module and those API routes.

## API foundation

Start the API in development mode with `npm run api:dev`, or without file watching with `npm run api:start`. It listens on `http://127.0.0.1:3000` by default. Check liveness at `http://127.0.0.1:3000/api/v1/health/live` and database readiness at `http://127.0.0.1:3000/api/v1/health/ready`. `API_PORT`, `LOG_LEVEL`, `NODE_ENV`, `CORS_ORIGINS`, and `ENABLE_DEV_PAYMENTS` are configurable in `.env`; allowed origins are comma-separated and must be explicit. Set `ENABLE_DEV_PAYMENTS=true` only to exercise the clearly labeled local payment simulator. The app refuses this setting with `NODE_ENV=production`. The current CORS defaults allow the local static previews on ports/hosts documented in `.env.example`.

## Connected customer pages

Run `npm run api:dev` in one terminal and `npm run dev` in another. Open `http://127.0.0.1:4173/`. The shared frontend API client automatically targets port 3000 when the static preview uses the default port 4173; deployments use same-origin `/api/v1` by default. A page can override this with `<meta name="api-base-url" content="https://your-api.example/api/v1">`. For cookie-based sessions, serve the page and API from the same site and keep the API origin on the configured CORS allowlist.

The customer UI is split across Home (`/`), Workspace (`/services.html`), Menu and Contact (`/menu.html`), and Account (`/login.html`). Workflows include account registration/sign-in/password recovery and password change, menu search/category filtering, cart and order placement/history, workspace availability and booking, and public enquiries. Payment is not connected to a provider. An opt-in development simulator is available only with `ENABLE_DEV_PAYMENTS=true`; the account order history exposes test payment outcomes and it changes local payment records only. It never processes money. Product image upload and staff/admin screens are outside these customer pages.

## Vercel deployment preparation

The repository includes a Vercel function at `api/index.js`. A Vercel rewrite maps `/api/v1/*` to that function, which restores the original API path before forwarding the request to Express. The build command generates Prisma Client, includes the generated client files in the function bundle, and assembles the customer pages, frontend assets, images, and legacy redirects into the ignored `public/` output directory. No production database or Vercel project is provisioned by this repository change.

To deploy, import this Git repository into Vercel with the project root set to the repository root. Configure a hosted PostgreSQL `DATABASE_URL` in Vercel for Production and Preview environments as appropriate. Add `NODE_ENV=production`, `ENABLE_DEV_PAYMENTS=false`, `LOG_LEVEL=info`, and `CORS_ORIGINS` containing the exact deployed site origin(s), without a trailing slash. Configure the database provider's pooled connection URL for runtime if offered, and a direct URL only if required for migration operations. Do not copy the local `.env` into Git or paste its credentials into documentation.

After the first deployment, set the deployed origin in `CORS_ORIGINS` and redeploy. Apply reviewed migrations using `npm run db:migrate:deploy` against the hosted database before relying on API features; do not run the development seed against production. Password recovery remains unavailable until all SMTP variables and `PASSWORD_RESET_URL` point to the deployed account recovery flow. Payment simulation must stay disabled in production; a real payment provider is not configured. Database connectivity and Vercel function behavior still need verification in the actual Vercel project.

## Authentication foundation

The API supports customer registration, login, logout, current-user lookup, password change, and reset-token endpoints. Passwords use bcrypt; session and reset secrets are random opaque tokens stored only as hashes. The API sets an HttpOnly SameSite=Lax cookie, requires a CSRF header for authenticated mutations, and rate limits auth endpoints. Public registration can only assign `CUSTOMER`.

Password reset requests always return the same generic response. Email is sent only when all SMTP settings and `PASSWORD_RESET_URL` are configured in `.env`; `.env.example` leaves these blank. Configure a real SMTP service and the future reset page before treating recovery as operational. Do not put mail credentials in source control.

## PostgreSQL and Prisma

1. Install/start PostgreSQL and create a development database named `brew_focus_dev` (or choose another local name).
2. Copy `.env.example` to `.env` and replace the connection placeholders locally. Never commit `.env`.
3. From the repository root, run `npm run db:validate` and `npm run db:generate`.
4. Against a disposable development database, run `npm run db:migrate:dev` to apply/create migrations, then `npm run db:seed` to insert the built-in roles and development starter menu/workspace inventory. Suggested prices use ZMW; confirm them before production. The seed uses Node's built-in TypeScript stripping and does not require a separate TypeScript runner.
5. For an already reviewed migration in a deployment environment, use `npm run db:migrate:deploy`; do not run development migration commands against production.

PostgreSQL 18.7 is installed and accepting connections on `127.0.0.1:5432`. The local `.env` is configured and ignored by Git. The initial migration and workspace-pricing migration have been applied to `brew_focus_dev`; the built-in roles, 25 suggested menu products, and six sample workspaces have been seeded, and connectivity has been verified. Keep the local connection string private and do not commit `.env`.
