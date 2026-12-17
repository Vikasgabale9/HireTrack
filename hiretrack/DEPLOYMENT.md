# HireTrack deployment checklist

This is a deployment recipe, not evidence that the app has been deployed. Complete local testing first.

## 1. MongoDB Atlas

1. Use a dedicated database user with a strong password.
2. In Network Access, allow the API host's outbound IPs. For platforms with changing outbound IPs, review the provider's current networking guidance; do not leave `0.0.0.0/0` open as a casual permanent shortcut.
3. Copy the Atlas connection string and use database name `hiretrack`.
4. Keep the URI only in the backend environment variables.

## 2. Deploy API (Render example)

1. Push the `hiretrack` folder to a GitHub repository.
2. Create a Render **Web Service** connected to that repository.
3. Set **Root Directory** to `server`.
4. Build command: `npm install`.
5. Start command: `npm start`.
6. Add environment variables in the service dashboard:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your Atlas connection string>`
   - `JWT_SECRET=<new random secret, 48+ random bytes>`
   - `CLIENT_URL=https://YOUR-FRONTEND.vercel.app`
   - `PORT` is normally supplied by Render; do not hard-code it.
7. Deploy and open `https://YOUR-API.onrender.com/api/health`. It should return JSON with `success: true`.
8. Inspect logs if startup fails. Common causes: invalid URI/password encoding, Atlas network access, missing JWT secret, or wrong root directory.

## 3. Deploy frontend (Vercel example)

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `client`.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add `VITE_API_URL=https://YOUR-API.onrender.com` (no trailing slash required).
5. Deploy. Update backend `CLIENT_URL` to the exact deployed frontend origin, then redeploy/restart the API.
6. Test registration, login, CRUD, filtering, refresh and logout on the public URL.

## 4. Production verification

- Confirm HTTPS on both frontend and API.
- Confirm the API health route is public and protected routes reject requests without a token.
- Create a test account and verify that one account cannot read, update or delete another account's records.
- Confirm data persists after a full browser refresh and a fresh login.
- Check browser console, network requests and hosting logs.
- Never put `MONGODB_URI` or `JWT_SECRET` in Vercel/client environment variables.
- Remove test records/accounts if appropriate before sharing a demo.

## 5. Submission evidence

Record the actual public URLs, GitHub repository URL, tested features, screenshots and known limitations. Do not claim a feature passed unless you personally tested it.
