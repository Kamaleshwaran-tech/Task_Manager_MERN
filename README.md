# TaskFlow

TaskFlow is a full-stack task and productivity management system for organizing daily work, priorities, and due dates. It provides a React dashboard backed by an Express REST API and MongoDB/Mongoose persistence.

> **Project status:** Core backend APIs and frontend screens/API wiring are implemented. The backend test suite passed in the documented run. Frontend test/build execution and live Atlas/browser verification remain blocked or unverified as described below.

## Problem statement

People need a central place to capture tasks, prioritize what matters, track progress, and notice deadlines. TaskFlow brings these workflows together and shows per-user task progress in a dashboard.

## Features

- Register, sign in/out, and restore an authenticated session.
- Hash passwords and authenticate with JWTs held in HTTP-only cookies.
- Create, read, update, change status, filter, sort, search, and delete owned tasks.
- View dashboard totals, pending/in-progress/completed/overdue counts, and completion percentage.
- Use responsive login, registration, dashboard, and task-management screens.
- Protect frontend routes and enforce ownership on every task API operation.
- Display loading, empty, validation, and server-error feedback.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, Vite, JavaScript, Material UI, Emotion, React Router, Axios |
| Backend | Node.js, Express 5, JavaScript, REST |
| Database | MongoDB Atlas, Mongoose |
| Authentication/security | JSON Web Token, bcryptjs, HTTP-only cookies, Helmet, CORS, express-validator |
| Testing | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library |

### Dependency purpose

- `react`, `react-dom`: component-based frontend and DOM rendering.
- `vite`, `@vitejs/plugin-react`: frontend development server, React transforms, and production build.
- `react-router-dom`: client-side routes and protected workspace navigation.
- `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`: Material UI components, icons, and styling runtime.
- `axios`: centralized HTTP requests with cookie credentials and shared error handling.
- `express`: REST API framework; `mongoose`: MongoDB connection, schemas, validation, and queries.
- `bcryptjs`: one-way password hashing; `jsonwebtoken`: signed session token generation/verification.
- `cookie-parser`: parse the HTTP-only auth cookie; `cors`: restrict browser origins and permit credentialed requests; `helmet`: security-related HTTP headers.
- `express-validator`: validate API request body, parameters, and query filters.
- `dotenv`: load local server environment values; `nodemon`: restart the backend while developing.
- `jest`, `supertest`: backend tests and HTTP-level API requests; `mongodb-memory-server`: isolated temporary MongoDB for backend tests.
- `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`: frontend test runner and user-oriented DOM assertions.

## Architecture

```text
Browser
  React pages/components
    AuthContext
    Axios API modules (credentials enabled)
       |
       | HTTP/JSON + HTTP-only taskflow_token cookie
       v
  Express API
    routes -> validators/auth middleware -> controllers -> Mongoose models
       |
       v
  MongoDB Atlas
```

The client has separate API modules for auth, tasks, and dashboard data. `AuthContext` restores the session through `/api/auth/me`; an unauthorized response on a protected operation clears the in-memory user and routes to sign-in. Task screens send search, status, priority, and sort values to the server and reload server data after mutations. The client does not use a static task array as application data.

The server separates route definitions, validation, middleware, controllers, models, and database connection logic. Each task operation includes the authenticated user ID in its database query. Requests cannot set `userId` themselves. The API returns `{ "success": true, "data": ... }` on success and a consistent `{ "success": false, "error": { "code": ..., "message": ... } }` envelope on errors.

## Folder structure

```text
Task_Manager_MERN/
  client/
    src/
      api/                  # Axios instance and endpoint modules
      app/                  # Material UI theme
      components/           # Layout, task and feedback components
      context/              # Authentication state
      features/
        auth/               # Login and registration
        dashboard/          # Statistics and overview
        tasks/              # Task list and filters
      pages/                # Not-found page
      test/                 # Vitest setup
      App.jsx
      main.jsx
      styles.css
    .env.example
    index.html
    package.json
    vite.config.js
  server/
    src/
      config/               # MongoDB connection
      controllers/          # Auth, task, dashboard handlers
      middleware/           # Authentication and errors
      models/               # User and Task
      routes/               # REST endpoints
      utils/                # Errors and response helper
      validators/           # Request validation
      app.js
      server.js
    tests/                  # Jest/Supertest tests
    .env.example
    jest.config.js
    package.json
  docs/
    CODE0_USAGE.md
    screenshots/            # Add real screenshots when available
  .env.example
  .gitignore
  README.md
```

## Database schema

**User** (`users`): `name` (required, 2–60 chars), `email` (required, normalized, unique), `password` (required, bcrypt hash, excluded from normal reads), and Mongoose `createdAt`/`updatedAt` timestamps.

**Task** (`tasks`): `title` (required, 1–120 chars), `description` (up to 2,000 chars), `priority` (`Low`, `Medium`, `High`), `status` (`Pending`, `In Progress`, `Completed`), `dueDate` (required date), `userId` (required User reference), and timestamps. Indexes support user/date and user/recent-created queries.

A task is overdue if its due date is earlier than the current time and it is not Completed. Dashboard values are derived from the signed-in user's tasks only.

## API reference

All successful endpoint responses use the success envelope described above. Authentication is established using an HTTP-only `taskflow_token` cookie.

### Authentication

| Method | Endpoint | Request | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | `{ "name", "email", "password" }` | `201`, user and auth cookie |
| `POST` | `/api/auth/login` | `{ "email", "password" }` | `200`, user and auth cookie |
| `GET` | `/api/auth/me` | Auth cookie | `200`, current user |
| `POST` | `/api/auth/logout` | Auth cookie optional | `200`, clears cookie |

### Tasks

Every task endpoint requires authentication. The server sets `userId` and rejects ownership fields supplied by clients.

| Method | Endpoint | Request/parameters | Success |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | Optional `search`, `status`, `priority`, `sort` query params | `200`, `{ tasks, total }` |
| `POST` | `/api/tasks` | `title`, optional `description`, `priority`, `status`, required ISO `dueDate` | `201`, created task |
| `GET` | `/api/tasks/:id` | MongoDB task ID | `200`, task |
| `PUT` | `/api/tasks/:id` | Any editable fields: title, description, priority, dueDate | `200`, updated task |
| `PATCH` | `/api/tasks/:id/status` | `{ "status": "Pending \| In Progress \| Completed" }` | `200`, updated task |
| `DELETE` | `/api/tasks/:id` | MongoDB task ID | `200`, confirmation |

`search` matches title case-insensitively. `status` accepts `Pending`, `In Progress`, `Completed`; `priority` accepts `Low`, `Medium`, `High`; `sort` accepts `dueDate` (ascending) or `recentlyCreated` (descending). A task owned by another user is returned as `404` to avoid disclosing its existence.

### Dashboard and health

| Method | Endpoint | Auth | Success |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Required | `200`, total, pending, inProgress, completed, overdue, completionPercentage |
| `GET` | `/api/health` | Not required | `200`, service status |

Common statuses include `400` invalid input/ID, `401` missing/invalid session, `404` missing route/task, `409` duplicate email, and `500` unexpected server/database failure. Internal errors are returned without database connection details.

## Environment variables

Copy example files and populate local values. Never commit `.env` files.

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | Server | HTTP listen port; defaults to `5000` in application code. |
| `HOST` | Server | Listen interface; defaults to `127.0.0.1` for local development. Use the deployment platform's required bind interface. |
| `CLIENT_ORIGIN` | Server | Exact browser origin permitted by credentialed CORS. |
| `MONGODB_URI` | Server | Private MongoDB Atlas connection string. Replace the example placeholders locally; do not paste it into source control. |
| `JWT_SECRET` | Server | Random signing key, at least 32 characters. Keep private and rotate if exposed. |
| `JWT_EXPIRES_IN` | Server | Token lifetime accepted by `jsonwebtoken`, default `1d`. |
| `VITE_API_URL` | Client build | Backend origin (for example `https://api.example.com`); the Axios client appends `/api`. Leave unset in development to use the Vite `/api` proxy. This value is public, not a secret. |

For Atlas, create a database user with only the required database permissions and allow the deployment's outbound IP/network according to your provider. Avoid broad network access where possible. Use separate credentials for local, test, and production environments.

## Installation and local execution

Prerequisites: a supported Node.js/npm installation and a MongoDB Atlas cluster (or another MongoDB URI) for live server startup.

```powershell
npm --prefix client install
npm --prefix server install
```

Set `MONGODB_URI` and `JWT_SECRET` in `server/.env`. Start the backend and frontend in separate terminals:

```powershell
npm --prefix server run dev
npm --prefix client run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173`. Check the backend with:

```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
```

## Testing

```powershell
npm --prefix server test
npm --prefix client run test -- --run
npm --prefix client run build
```

The backend tests use `mongodb-memory-server`; they do not require or write to the configured Atlas database. Frontend tests may mock API modules to exercise UI transitions, but runtime app data comes from the real API.

### Recorded verification (2026-12-17)

| Check | Result |
| --- | --- |
| `npm --prefix server test` | Passed: one suite, 10 tests. Auth/password/duplicate email, task CRUD/status, validation, malformed IDs, unauthenticated task access, cross-user access denial, dashboard ownership, and sanitized DB errors were covered. |
| `npm --prefix client run test -- --run` | Blocked before test discovery: Windows Application Control blocked `rollup-win32-x64-msvc.node`; 0 client tests executed. |
| `npm --prefix client run build` | Blocked before build for the same native Rollup module policy. |
| `npm --prefix server run dev` | Did not start because no valid local `MONGODB_URI` was configured. |
| `Invoke-RestMethod http://127.0.0.1:5000/api/health` | Failed with connection refused because the server was not listening. |

The above describes that recorded run only; rerun the commands in your own environment before submission.

## Deployment preparation

No hosting provider has been selected, so this repository does not include provider-specific deployment manifests. These settings are the portable deployment contract:

1. **MongoDB Atlas:** provision a production cluster, least-privilege database user, and restricted network access; store the URI in the backend secret/environment manager.
2. **Express backend:** deploy the `server/` directory, install its dependencies, run `npm start`, configure `PORT`, `HOST`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and exact `CLIENT_ORIGIN`. Set `HOST` to the platform-required interface (often `0.0.0.0`). Enable HTTPS.
3. **React frontend:** deploy the `client/` directory using `npm run build` and serve `dist/`. Configure `VITE_API_URL` to the HTTPS backend origin at build time. Configure SPA fallback/rewrite to `index.html` in the selected host's dashboard/settings.
4. **Cookies/CORS:** use HTTPS in production; backend production cookies are marked `Secure`, `HttpOnly`, and `SameSite=Lax`. Allow only the actual frontend origin and credentialed requests. If frontend/backend are on different sites rather than same-site subdomains, revisit cookie `SameSite`/`Secure` and CSRF protections before release.
5. **Smoke test:** verify `/api/health`, registration/login/logout, refresh/session restoration, CRUD ownership, and browser cookies after deployment.

Deployment links: **Not deployed.**

## Screenshots

No genuine screenshots have been captured or supplied yet. The `docs/screenshots/` directory is reserved for real application captures; do not treat a placeholder as a screenshot. Add captures after running the application and reviewing them for personal data before publication.

## Code0 development experience

See [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md) for a record of actual assisted activities, the requested work, independent checks, and outcomes. It intentionally does not claim that blocked or unexecuted tests passed.

## Known limitations and remaining work

- Frontend tests and production build need to be rerun on a machine where Application Control permits the installed Rollup native module.
- Add valid local Atlas settings and verify live server startup, health, and the complete registration-to-delete browser flow.
- Capture and review real screenshots; no screenshots or deployment links currently exist.
- Select a hosting provider before adding provider-specific deployment configuration; deploy and add resulting URLs only after successful deployment.
- Run a final full-flow review after frontend tests/build pass. Consider CSRF defenses and production cookie policy for the final deployment topology.
- Review npm audit findings and update dependency versions deliberately before a public production release.
- GitHub publishing has not been performed; obtain the requested approval before publishing.

## Final submission checklist

- [x] Separate React/Vite client and Express API with MongoDB/Mongoose code.
- [x] Authentication, task endpoints, validation, and task ownership checks implemented.
- [x] README documents architecture, schemas, API, configuration, local setup, and test commands.
- [x] Environment examples contain placeholders only; `.gitignore` excludes local environment values.
- [x] Actual backend test results and known blockers documented.
- [x] Code0 usage records only actual work performed.
- [ ] Re-run client tests and build successfully.
- [ ] Configure Atlas and verify live API/browser workflows.
- [ ] Capture actual screenshots and add them under `docs/screenshots/`.
- [ ] Choose a hosting provider, deploy, smoke test, and record real deployment URLs.
- [ ] Review dependency audit findings and remaining production security requirements.
- [ ] Approve and perform GitHub publishing separately.
