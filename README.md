# Sweety — Blood Glucose Tracker

A small full-stack web app where a patient records up to 4 blood glucose readings a day (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`) and views **Daily**, **Month-to-date**, and **Previous month** reports.

## Tech Stack

- **Backend:** Node.js, Express 5, Zod 4, JWT (`httpOnly` cookies via `cookie-parser`), bcrypt, `express-rate-limit`, `cors`
- **Database:** PostgreSQL (Neon) with Prisma 7 and `@prisma/adapter-pg`
- **Frontend:** React 19, Vite, React Router, Axios, Tailwind CSS v4

## Project Structure

```text
sweety/
  server/
    server.js              # Entry point (starts HTTP server)
    prisma7.config.ts      # Prisma 7 CLI config (DIRECT_URL + seed command)
    prisma/
      schema.prisma        # User, Reading, Slot enum
      migrations/
      seed.js              # Demo user + sample readings
    src/
      app.js               # Express app setup
      db.js                # PrismaClient with PrismaPg adapter
      config/env.js        # Zod startup env validation
      middleware/          # auth.js, errorHandler.js
      validators/          # authValidator.js, readingValidator.js, reportValidator.js
      controllers/         # authController.js, readingsController.js, reportsController.js
      routes/              # auth.js, readings.js, reports.js
      services/            # readingRules.js, reportRanges.js (pure functions)
    .env.example
  client/
    src/
      api/                 # axios.js, authApi.js, readingsApi.js, reportsApi.js
      components/          # Navbar, ProtectedRoute, ReadingForm, ReadingList, ReportCard
      context/             # authContext.js, AuthContext.jsx
      hooks/               # useAuth.js
      pages/               # LoginPage, RegisterPage, ReadingsPage, ReportsPage
      routes/              # AppRoutes.jsx
      utils/               # constants.js, date.js
    .env.example
```

## Setup

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd sweety

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Copy the example files and fill in your values (never commit `.env`):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env` variables:
- `DATABASE_URL` — PostgreSQL pooled connection string (used by the app at runtime, host contains `-pooler` on Neon).
- `DIRECT_URL` — PostgreSQL direct connection string (used by Prisma CLI migrations).
- `TEST_DATABASE_URL` — separate database/branch connection string reserved for automated API tests.
- `JWT_SECRET` — long random string used to sign JWT cookies.
- `PORT` — server port (default `4000`).
- `CLIENT_URL` — frontend origin allowed by CORS (default `http://localhost:5173`).
- `APP_TIMEZONE` — timezone used to check "today" for future-date validation (default `Asia/Kolkata`).

`client/.env` variables:
- `VITE_API_URL` — backend API base URL (default `http://localhost:4000/api`).

### 3. Set up the database

Inside `server/`:

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

*(For local development with schema changes, use `npx prisma migrate dev`.)*

### 4. Run the app

In two terminals:

```bash
# Terminal 1 — backend (http://localhost:4000)
cd server
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client
npm run dev
```

To create a production build of the frontend:

```bash
cd client
npm run build
```

### 5. Run tests

Unit tests use Node's built-in test runner (`node:test`) and require **no database setup**:

```bash
cd server
npm test
```

Tests cover glucose validation (`39`, `40`, `600`, `601`, `99.5`, missing values), invalid calendar dates (`2026-02-31`), future-date checks, 4/day limit vs duplicate slot, editing on a full day, report ranges (including January rollover, leap-year February, and 1st of month), and stats rounding.

## Demo Account

After running `npx prisma db seed`:

- **Email:** `demo@sweety.app`
- **Password:** `password123`

The seed script is idempotent (safe to run multiple times) and creates sample readings in both the current month and the previous month, leaving today's 4th slot (`After dinner`) empty so you can immediately try adding a reading.

## API Overview

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/register` | No | Create account and set `httpOnly` cookie |
| `POST` | `/api/auth/login` | No | Log in (rate-limited) and set `httpOnly` cookie |
| `POST` | `/api/auth/logout` | No | Clear auth cookie |
| `GET` | `/api/auth/me` | Yes | Return current user |
| `GET` | `/api/readings?date=YYYY-MM-DD` | Yes | List readings for the user (optional date filter) |
| `POST` | `/api/readings` | Yes | Add a reading |
| `PUT` | `/api/readings/:id` | Yes | Update a reading owned by the user |
| `DELETE` | `/api/readings/:id` | Yes | Delete a reading owned by the user |
| `GET` | `/api/reports/:type?date=YYYY-MM-DD` | Yes | Report summary (`daily`, `mtd`, or `monthly`) |

All errors are returned as `{ "message": "..." }`.

## Notes

- **PostgreSQL instead of MongoDB:** The assignment brief requested Node.js + Express + PostgreSQL + React, so PostgreSQL (via Neon + Prisma 7) is used directly.
- **Timezone assumption:** Future-date validation compares against "today" in `APP_TIMEZONE` (`Asia/Kolkata` by default) using `Intl.DateTimeFormat('en-CA', { timeZone })`, avoiding UTC midnight bugs.
- **Key decisions:**
  - JWT is stored in an `httpOnly` cookie (`SameSite=Lax`, `Secure` in production, `7d` expiry) instead of `localStorage`.
  - Database-level `@@unique([userId, date, slot])` constraint plus `P2002` handling prevents race-condition duplicates.
  - Validation order checks the 4-readings/day limit before duplicate slot so the 4/day error message is always reachable.
  - Strict calendar date validation via Zod 4's `z.iso.date()` rejects impossible dates like `2026-02-31`.
  - Another user's reading returns `404` (not `403`) to avoid leaking record existence.
  - Daily readings use `orderBy: { slot: 'asc' }`, relying on PostgreSQL enum declaration order.
- **What I'd improve with more time:**
  - Add API integration tests with `supertest` against `TEST_DATABASE_URL` and GitHub Actions CI.
  - Add pagination on `GET /api/readings` and a Recharts monthly trend line chart on the Reports page.
  - Add frontend tests with React Testing Library for `ReadingForm`.
