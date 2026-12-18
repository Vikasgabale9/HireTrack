# Upgrade implementation notes

This archive extends the supplied Phase 4 source. It includes:

- Cloudinary-backed authenticated profile photo upload/removal.
- User-only email OTP password recovery with Nodemailer/SMTP.
- OTP HMAC hashing, five-attempt limit, five-minute expiry, 60-second resend cooldown, one-use verification and short-lived reset token.
- JWT token-version invalidation after password changes.
- Password visibility toggles in sign-in, registration, profile password change and reset flow.
- Separate Handlebars admin panel at `/admin`, independent of user JWT/OTP authentication.
- Admin seeding from environment variables, bcrypt password hash, Mongo-backed production sessions, CSRF token checks and login rate limiting.
- Admin overview, searchable/paginated user and application lists, detail pages, and user activate/deactivate action.

## Before starting

1. Extract the archive.
2. Copy `server/.env.example` to `server/.env`.
3. Configure MongoDB, JWT secret, admin password, admin session secret, SMTP and Cloudinary.
4. Use a Gmail App Password if using Gmail SMTP. Never use or share your normal Gmail account password.
5. Run `npm.cmd run install:all`, then `npm.cmd install` at the project root.
6. Run `npm.cmd run test` and `npm.cmd run build`.
7. Start with `npm.cmd run dev`.

Admin:
- URL: `http://localhost:5000/admin`
- Email: `admin@hiretrack.com`
- Password: the value you set in `ADMIN_PASSWORD`.
- Admin is seeded only if no admin record exists. Changing `ADMIN_PASSWORD` later does not overwrite an existing hash.

## Verification boundary

Backend source files passed `node --check` during archive preparation. Package installation could not be completed in the preparation environment because npm registry access timed out. Therefore the new backend tests, dependency integration, React production build and real SMTP/Cloudinary delivery have NOT been executed here. Run the commands above locally. Real email delivery and image upload require your own valid SMTP and Cloudinary credentials.
