# Submission readiness note

This archive is a sanitized source copy of the supplied HireTrack project.

Before assessment submission:
- Configure `server/.env` locally from `server/.env.example`; never commit it.
- Run backend tests and the frontend production build.
- Test registration, login, application CRUD, filtering, persistence, and cross-user isolation.
- Implement and test interview management if it is part of the rubric.
- The current sidebar uses in-dashboard section scrolling, not separate `/applications` and `/insights` routes.
- Complete `CODE0_ACTIVITY_LOG.md` only with real Code0 activity and evidence.
- Add genuine screenshots to `screenshots/`.
- Confirm the live deployment and repository contents.

The uploaded archive included a real `server/.env` file. If its credentials were ever pushed to a public repository or otherwise exposed, rotate the MongoDB database password and JWT secret immediately.
