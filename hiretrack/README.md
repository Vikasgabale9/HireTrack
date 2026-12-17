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
