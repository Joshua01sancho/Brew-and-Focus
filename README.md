# Brew & Focus

Brew & Focus is a café and workspace website for browsing the menu, finding a place to work, requesting a booking, and managing customer orders.

## Features

- Browse coffee, tea, and pastries with café photography and prices in Zambian kwacha.
- Explore workspace options with capacity, room size, hourly pricing, and availability.
- Create an account, manage account details, and sign in.
- Add menu items to a cart, place orders, and view order history.
- Send enquiries through the contact form.
- Use a shared API and PostgreSQL database for customer and business data.

Payment processing is not connected. Development payment simulation is disabled in production. Password recovery email requires SMTP configuration.

## Technology

- Customer website: HTML, CSS, JavaScript, Bootstrap
- API: Node.js and Express
- Database: PostgreSQL with Prisma
- Deployment configuration: Vercel

## Run locally

Requirements: Node.js 24 and PostgreSQL.

1. Install packages:

   ```sh
   npm ci
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL` for your PostgreSQL database. Keep `.env` private; it is ignored by Git.
3. Prepare the database:

   ```sh
   npm run db:validate
   npm run db:generate
   npm run db:migrate:dev
   npm run db:seed
   ```

4. Start the API in one terminal:

   ```sh
   npm run api:dev
   ```

5. Start the website in another terminal:

   ```sh
   npm run dev
   ```

6. Open <http://127.0.0.1:4173/>.

The API listens on port 3000. Check `/api/v1/health/live` for liveness and `/api/v1/health/ready` for database readiness. For environment details and database instructions, see [Development Setup](docs/DEVELOPMENT_SETUP.md).

## Pages

- `/` — Home
- `/services.html` — Workspaces and booking
- `/menu.html` — Menu and contact
- `/login.html` — Account, cart, and orders

## Deployment

The repository includes Vercel configuration and exports the Express application from its root entry point. A hosted PostgreSQL database and production environment variables must be configured in Vercel before deployment. See the [deployment setup guide](docs/DEVELOPMENT_SETUP.md#vercel-deployment-preparation).

## Project documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API specification](docs/API_SPECIFICATION.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [Security checklist](docs/SECURITY_CHECKLIST.md)
- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Task tracker](docs/TASK_TRACKER.md)
