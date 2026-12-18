# HireTrack — Job Application Tracker

A MERN application for keeping job applications organized. Users can create an account, sign in, add and edit applications, update their status, search/filter their records, record follow-up dates and notes, and view dashboard statistics.

> **Important:** This ZIP contains the application source and setup/deployment guides. It is not connected to your MongoDB Atlas account, does not contain your secrets, and has not been deployed. You must configure your own environment variables and verify the app locally before submitting it.

## Features

- Email/password registration and login; passwords hashed with bcrypt.
- JWT-protected API endpoints and account-scoped application records.
- Create, read, update and delete job applications.
- Status tracking: Applied, Under Review, Interview, Offer, Rejected.
- Search by company, role or location; filter by status.
- Dashboard counts, applied date, job link, follow-up date and notes.
- Client-side loading/error states, responsive layout, logout and session persistence.
- Express security headers, CORS allow-list, rate limiting, input validation and centralized error handling.

## Tech stack

- **Frontend:** React 18, Vite, React Router dependency, Axios, Lucide React, CSS.
- **Backend:** Node.js, Express 4, Mongoose 9, Zod 4, JWT, bcryptjs.
- **Database:** MongoDB Atlas or local MongoDB.

## Requirements

- Node.js 20.19+ or 22.12+ recommended (use a supported LTS release).
- npm.
- MongoDB Atlas account or local MongoDB instance.

## Run locally (Windows PowerShell)

Open a terminal in the folder containing this README (`hiretrack`). PowerShell users can use `npm.cmd` if script execution blocks `npm`.

1. Install all dependencies:

   ```powershell
   npm.cmd run install:all
   ```

2. Create `server/.env` by copying `server/.env.example`. Fill in:

   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://DB_USER:URL_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/hiretrack?retryWrites=true&w=majority
   JWT_SECRET=YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
   CLIENT_URL=http://localhost:5173
   ```

   Generate a secret in PowerShell:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   Never commit `.env`, paste credentials into Code0 prompts, or share database passwords. In Atlas, create a database user, allow your current IP in Network Access, and use the database user's password (not your Atlas website password). URL-encode special characters in the password.

3. (Optional) Create `client/.env` from `client/.env.example`. The default API URL is already `http://localhost:5000`.
4. Start backend and frontend in one terminal:

   ```powershell
   npm.cmd run dev
   ```

   Or use two terminals with `npm.cmd run dev:server` and `npm.cmd run dev:client`.

5. Open **http://localhost:5173**. Backend health check: **http://localhost:5000/api/health**.
6. Register a new user and create a test application. Confirm it remains after refreshing and signing in again.

## API reference

All application routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications` | List own applications; optional `?status=Interview&search=acme` |
| POST | `/api/applications` | Create application |
| GET | `/api/applications/:id` | Read one own application |
| PUT | `/api/applications/:id` | Update own application |
| DELETE | `/api/applications/:id` | Delete own application |
| GET | `/api/dashboard/stats` | Current user's status totals |

Application JSON fields: `company` and `role` (required); `location`, `status`, `appliedAt`, `jobUrl`, `notes`, `followUpDate` (optional). Dates should be ISO date strings. Status must be one of the five listed above.

## Tests and build checks

```powershell
npm.cmd install --prefix server
npm.cmd test --prefix server
npm.cmd install --prefix client
npm.cmd run build --prefix client
```

The API test suite uses Node's built-in test runner and Supertest. These tests check basic routes and anonymous access protection; they are not a substitute for end-to-end testing with a real MongoDB instance. Manually test registration, duplicate registration, login failures, CRUD, filtering, cross-account access denial, refresh persistence and logout.

## Deployment guide

Read [`DEPLOYMENT.md`](./DEPLOYMENT.md) before deploying. Suggested split deployment: MongoDB Atlas for data, Render (or another Node host) for the API, and Vercel for the Vite frontend. Configure production environment variables and CORS origins on the hosting providers. Do not deploy until local auth and CRUD work.

## Screenshots and demo

Put genuine screenshots in `screenshots/` after running the application. Recommended: sign-in, dashboard with your own sample records, add/edit modal, and filtered list. Do not use fabricated screenshots or claim a deployment that has not happened.

## Code0 activity evidence

See [`CODE0_ACTIVITY_LOG.md`](./CODE0_ACTIVITY_LOG.md). Record only actions you actually performed with Code0. Include the real prompt, Code0's response or proposed changes, your independent verification, changes you accepted/rejected, and the outcome. Do not invent Code0 usage to satisfy the assessment.

## Security and known scope

- Passwords are hashed; raw passwords are never returned by user queries.
- Each application query is scoped to the authenticated user's ID. Do not remove this ownership filter.
- JWT is stored in browser localStorage in this implementation. This is simple for an assessment but has an XSS trade-off; a production system with higher security requirements should consider HttpOnly Secure SameSite cookies and CSRF protection.
- Add password reset, email verification, pagination, stronger URL validation, audit logging and end-to-end tests before treating this as a production-grade product.

## License

MIT


## Backend architecture

The backend uses a layered request flow:

`Routes → Controllers → Services → Mongoose Models → MongoDB`

- **Routes** declare endpoints, authentication and request validation.
- **Controllers** translate HTTP requests into service calls and format responses.
- **Services** contain application, authentication and dashboard business logic.
- **Validators** define request schemas using Zod.
- **Models** define persisted MongoDB documents.

Existing authentication, application CRUD and dashboard statistics endpoints are retained. New modules such as interview management and insights are planned separately and should not be considered implemented until their APIs and UI are completed and tested.


## Phase 2 backend modules

The backend now includes:
- Interview CRUD endpoints backed by interview subdocuments embedded in each user's Application documents.
- Insights overview aggregation for status distribution, monthly application counts, top companies, interview counts and conversion percentages.
- User profile retrieval/update and password change endpoints.
- Additional application fields: job description, salary range, employment type and recruiter details.
- The `Withdrawn` application status.
- Dashboard upcoming-interview data.

### New endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET, POST | `/api/interviews` | List/create interviews |
| GET, PUT, DELETE | `/api/interviews/:id` | Read/update/delete an interview |
| GET | `/api/insights/overview` | User-specific analytics |
| GET, PUT | `/api/users/me` | Read/update profile |
| PATCH | `/api/users/change-password` | Change password |
| PATCH | `/api/applications/:id/status` | Update application status |

All interview and analytics queries are scoped to the authenticated user. Interviews are stored inside their parent Application document; the API exposes them as a separate resource.

**Verification note:** JavaScript syntax checks were run for all 32 backend source files. Runtime integration tests against MongoDB were not run in this build environment.


## Frontend routes (Phase 3)

The frontend now uses React Router with distinct pages:
- `/login` and `/register`
- `/dashboard`
- `/applications`, `/applications/new`, `/applications/:id`
- `/interviews`
- `/insights`
- `/profile`
- `/settings`

The sidebar uses route links and active states. The application layout is shared across authenticated pages. Protected routes redirect unauthenticated users to `/login`.

The Interviews, Insights and Profile pages call the Phase 2 backend APIs. Settings currently provides session sign-out and clearly labels account deletion as unavailable; notification preferences and account deletion are not implemented.

## Root scripts

- `npm.cmd run dev` starts the client and server together.
- `npm.cmd run build` runs the Vite production build.
- `npm.cmd run test` runs the backend Node test suite.


## Phase 4 – Quality checks and fixes

### Fixes
- Dashboard and Insights aggregation controllers now pass the MongoDB ObjectId (`req.user._id`) to aggregation services. MongoDB aggregation pipelines do not cast string IDs automatically.
- The application detail page now exposes an Edit action.
- `/applications/:id/edit` now loads the selected application and opens the edit form.
- Added backend tests for anonymous access to the Interviews, Insights and Profile APIs, plus unknown-route behavior.
- Added Zod validator tests for authentication, applications, interviews, profile updates and password changes.

### Test coverage added
The test suite now includes API access-control checks and request-schema unit tests. These tests do not replace database integration tests: successful create/update/delete flows and user-to-user data isolation still need to be verified against a test MongoDB database.

### Manual QA checklist
1. Register a test account and sign in.
2. Create an application, edit it, open its details and delete it.
3. Schedule an interview against that application, edit its status, then delete it.
4. Confirm Dashboard upcoming interviews and Insights values update.
5. Update profile information and change password.
6. Sign out, then verify protected routes redirect to Login.
7. Refresh each page directly (including `/applications/:id`) and verify the route loads.
8. Test mobile navigation at a narrow viewport.

### Verification boundary
All backend JavaScript files passed `node --check`. Dependencies were not installed in the build environment, so the automated test suite and Vite production build were not executed here. Do not report those as passing until run locally.


## Account recovery, profile photos and admin panel

### SMTP email OTP (normal users only)

Password recovery sends a real one-time code by SMTP. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `SMTP_FROM_NAME`, and `SMTP_FROM_EMAIL` in `server/.env`. For Gmail, enable 2-Step Verification and create a Google App Password; use that App Password as `SMTP_PASSWORD` (not your normal Gmail password). OTPs are six digits by default, expire after five minutes, are stored hashed, and are limited to five verification attempts. A resend cooldown and API rate limiter are applied. The OTP is never returned by the API or printed to the console.

The React flow is `/forgot-password`. API endpoints:
- `POST /api/auth/forgot-password` — `{ "email": "user@example.com" }`
- `POST /api/auth/verify-reset-otp` — `{ "email": "...", "otp": "123456" }`; returns a short-lived reset token after verification.
- `POST /api/auth/reset-password` — `{ "email": "...", "resetToken": "...", "newPassword": "..." }`

The server intentionally responds with a generic message for unknown email addresses. If SMTP delivery fails for a registered account, it returns a service error rather than falsely claiming delivery. Password reset increments the user's token version, invalidating previously issued JWTs.

### Cloudinary profile photos

Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`. Uploads are sent through the backend, restricted to JPEG/PNG/WebP and 5 MB maximum. The MongoDB user record stores the Cloudinary secure URL and public ID. API endpoints: `POST /api/users/me/photo` with multipart field `photo`, and `DELETE /api/users/me/photo`.

### Handlebars admin panel

The server-rendered admin console is available at `http://localhost:5000/admin`. Configure:
- `ADMIN_EMAIL=admin@hiretrack.com`
- `ADMIN_PASSWORD=your-strong-password-at-least-12-characters`
- `ADMIN_SESSION_SECRET=a-random-secret-at-least-32-characters`

The admin account is created once during server startup and its password is bcrypt-hashed. Existing admin passwords are not overwritten on startup. To rotate an admin password, use a controlled database maintenance procedure to remove the existing admin record, then restart with the new environment value. Admin login is independent of normal user JWT authentication and does not use OTP. There is no public admin registration or admin password recovery. The admin panel uses HTTP-only/SameSite cookies, CSRF tokens and login rate limiting. Production sessions are persisted in MongoDB; local development uses Express's in-memory session store. User accounts can be activated/deactivated from the admin users list. Do not commit `server/.env`.

Generate secrets with:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### New configuration

Copy the full `server/.env.example` into `server/.env` and fill all required values. The server now requires a valid `ADMIN_SESSION_SECRET` and a configured admin password before startup. Cloudinary and SMTP settings are required only when using those features; profile photo upload and OTP delivery will return configuration errors if not set.
