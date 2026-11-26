# CSC 4035 Lab 5_Frameworks

> The original lab notes below are retained. The current repository also contains a Brew & Focus engineering foundation in progress; see [the Phase 0 audit](docs/PROJECT_AUDIT.md), [development setup](docs/DEVELOPMENT_SETUP.md), and [task tracker](docs/TASK_TRACKER.md).

## Brew & Focus website

This repository now has one customer website at the project root. Start it with `npm run dev` and open `http://127.0.0.1:4173/`. The former framework-specific paths redirect to this same site; Bootstrap is the page styling framework. Start the API separately with `npm run api:dev`. See [Development Setup](docs/DEVELOPMENT_SETUP.md).

## API foundation

Run `npm run api:dev` to start the Express API, then check `http://127.0.0.1:3000/api/v1/health/live` and `/api/v1/health/ready`. See [Development Setup](docs/DEVELOPMENT_SETUP.md) for environment configuration.

The API includes customer authentication and business routes for the menu, bookings, carts, orders, payment tracking, and enquiries. The customer website uses the shared `/api/v1` services. SMTP settings are required to deliver password reset links; see the setup guide before relying on account recovery.

## Lab Objectives Covered
- Used Bootstrap and Tailwind CSS to style responsive layouts.
- Applied both utility-first (Tailwind) and component-based (Bootstrap) design systems.
- Built a React.js app using components, props, and `useState()`.
- Compared manual DOM manipulation (in previous vanilla JS) with React's declarative approach.

---

## 1. Bootstrap Demo
- Created a page with:
  - A responsive **navbar**
  - A **two-column layout** using the grid system
  - A **styled button and alert**
- Used Bootstrap via CDN with no custom CSS.

Folder: `lab5-frameworks/bootstrap-demo/`

# 2. Tailwind CSS Demo
 Designed a **responsive card layout** using Tailwind classes:
  Includes image, heading, text, and call-to-action button
 Used utility classes like `bg-white`, `rounded`, `text-amber-900`, and `md:grid-cols-2`.

**Folder**: `lab5-frameworks/tailwind-demo/`

---

# React Demo
- Built an interactive **welcome component** in React:
  - Used **props** to display a name
  - Used `useState()` to toggle a message visibility
  - Styled with **Tailwind CSS** and included background + dynamic UI
- Hosted on CodeSandbox

**Folder**: `lab5-frameworks/react-demo/`  
**Link**: https://codesandbox.io/p/devbox/focused-haibt-fqr338

# Group Members
- Joshua Musukambale 2021418821
- MikeMike Shatamuka 2021453006

---

