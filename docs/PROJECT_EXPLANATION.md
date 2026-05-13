# Smart Conveyor Monitoring — Project Explanation

## Overview
Smart Conveyor Monitoring is a full-stack application for monitoring, simulating, and reporting on industrial conveyor systems. It provides a REST API backend (Node.js + Express) and a frontend single-page application (Vite + React/TypeScript) that visualizes conveyors, faults, maintenance logs, and activity.

## Key Features
- User authentication and role-based access (admin vs regular user).
- CRUD for conveyors, fault reporting and status updates, maintenance logs.
- Simulation service generating periodic telemetry/updates.
- Dashboard and exportable reports (faults, maintenance, activity).
- Postman collection included for API testing.

## Architecture
- Frontend: Vite + React/TypeScript. Runs on `http://localhost:5173` in dev mode.
- Backend: Node.js (ESM) + Express, Postgres for persistence. Runs on `http://localhost:5000`.
- Database: PostgreSQL (schema in `backend/database/schema.sql`).
- Simulation: `backend/src/services/simulationService.js` periodically inserts/updates data.

## Tech Stack
- Backend: Node.js 18+, Express, pg, nodemon (dev).
- Frontend: Vite, React, TypeScript.
- Dev tools: Postman (collection provided), dotenv for env config.

## Important Files
- [backend/src/app.js](backend/src/app.js#L1) — server entrypoint.
- [backend/.env](backend/.env#L1) — environment variables for local dev.
- [backend/database/schema.sql](backend/database/schema.sql#L1) — DB schema.
- [backend/postman/smart-conveyor.postman_collection.json](backend/postman/smart-conveyor.postman_collection.json#L1) — Postman collection.
- [src/app/routes and components](src#L1) — frontend app source.

## Environment & Setup (Local)
1. Ensure Node >= 18 and PostgreSQL are installed.
2. Start or configure a Postgres database and apply `backend/database/schema.sql`.
3. Create `.env` in `backend` (example keys below). Example minimal keys:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=postgres
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/postgres
JWT_SECRET=change_this
SIMULATION_ENABLED=true
SIMULATION_INTERVAL=5000
```

4. Install frontend deps (from repository root):

```bash
author@machine:~/intrenship$ npm install
```

5. Install backend deps and run dev watch (from `backend`):

```bash
cd backend
npm install
npm run dev:watch
```

6. Start frontend dev server (from repository root):

```bash
npm run dev
# or use the VS Code task: "Frontend: Dev Server"
```

## API Endpoints (summary)
Base URL: `{{baseUrl}}` = `http://localhost:5000`
- Auth
  - POST /auth/login — login (returns token)
  - POST /auth/register — register (admin only)
  - GET /auth/profile — get current user
  - PUT /auth/profile — update profile
  - PUT /auth/change-password — change password

- Conveyors (protected)
  - GET /conveyors — list
  - GET /conveyors/:id — get
  - POST /conveyors — create (admin)
  - PUT /conveyors/:id — update (admin)
  - PATCH /conveyors/:id/toggle — toggle (admin)
  - DELETE /conveyors/:id — delete (admin)

- Faults (protected)
  - GET /faults — list
  - POST /faults — create fault
  - PATCH /faults/:id/status — update status
  - DELETE /faults/:id — delete (admin)

- Maintenance (protected)
  - GET /maintenance
  - POST /maintenance — create (admin)
  - PATCH /maintenance/:id/status — update status (admin)

- Reports (protected)
  - GET /reports/dashboard
  - GET /reports/faults
  - GET /reports/maintenance
  - GET /reports/activity

For request/response examples, import the Postman collection at `backend/postman/smart-conveyor.postman_collection.json`.

## Testing
- Import the Postman collection and run `Auth -> Login` to set `authToken` environment variable, then test protected endpoints.
- Backend unit/integration tests: none bundled currently — consider adding Jest + supertest for API tests.

## Notes & Known Issues
- The backend simulation may attempt DB access; ensure DB credentials and SSL settings are correct. For Supabase-like hosted Postgres with self-signed certs, set `DB_SSL_REJECT_UNAUTHORIZED=false` in `backend/.env` (already added during setup).
- Change `JWT_SECRET` before production.

## Next Steps / Suggestions
- Add automated tests (Jest + supertest) for core endpoints.
- Add CI workflow to run tests and linting.
- Add database migrations and seed scripts (e.g., using `node-pg-migrate` or `knex`).

---
Created by the development assistant to provide a concise project explanation and runbook for local development.
