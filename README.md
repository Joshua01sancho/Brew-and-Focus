# Brew & Focus

Brew & Focus is a café website with menu browsing, workspace booking, customer accounts, cart and order history, and contact enquiries. The customer experience is one multi-page website styled with Bootstrap and backed by a shared Express API and PostgreSQL database.

## Run locally

Requirements: Node.js 24 and PostgreSQL.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` for your local PostgreSQL database. Keep `.env` private; it is ignored by Git.
3. Apply migrations and load the development catalog:

   ```powershell
   npm run db:validate
   npm run db:generate
   npm run db:migrate:dev
   npm run db:seed
   ```

4. Start the API in one terminal with `npm run api:dev`.
5. Start the website in another terminal with `npm run dev` and open <http://127.0.0.1:4173/>.

The API listens on port 3000. Liveness and database readiness endpoints are `/api/v1/health/live` and `/api/v1/health/ready`. Detailed configuration is in [Development Setup](docs/DEVELOPMENT_SETUP.md).

## Main pages

- Home: `/`
- Workspace reservations: `/services.html`
- Menu and contact: `/menu.html`
- Customer account, cart, and orders: `/login.html`

The menu and workspace pages use local photography in `images/`. Bootstrap is the website's styling framework.

## Deployment status

Vercel configuration is included in `vercel.json` with an API function entry at `api/index.js`. Deployment still requires a hosted PostgreSQL database and production environment variables configured in Vercel. See [Vercel and environment setup](docs/DEVELOPMENT_SETUP.md#vercel-deployment-preparation). The hosted database migrations and starter catalog data have been applied.

Real payment processing is not configured; keep `ENABLE_DEV_PAYMENTS=false` in production. Password recovery email is unavailable until SMTP settings and a recovery URL are configured.

## Team

- Joshua Musukambale — 2021418821
- MikeMike Shatamuka — 2021453006

## Engineering documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [API specification](docs/API_SPECIFICATION.md)
- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Task tracker](docs/TASK_TRACKER.md)
- [Security checklist](docs/SECURITY_CHECKLIST.md)
