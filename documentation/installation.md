# Local installation

## Prerequisites

- Node.js 20 or later with npm.
- MongoDB Community Server installed and running locally. The default database URL is `mongodb://127.0.0.1:27017/daloonline`.

## Start the application

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `JWT_SECRET` to a private random string (at least 32 characters). Keep `.env` out of source control.
3. From the repository root, run `npm install` and then `npm run dev`.
4. Visit `http://localhost:5173`. API health is available at `http://localhost:5000/api/health`.

The frontend uses `VITE_API_URL` if provided, otherwise `http://localhost:5000/api`. `CLIENT_ORIGIN` must match the frontend origin. Optional social sign-in uses frontend `VITE_GOOGLE_CLIENT_ID` and `VITE_FACEBOOK_APP_ID`, with matching backend `GOOGLE_CLIENT_ID` and `FACEBOOK_APP_ID` plus backend-only `FACEBOOK_APP_SECRET`. To send account welcome and sign-in notification emails, configure `RESEND_API_KEY` and a verified `EMAIL_FROM` sender in `backend/.env`. The backend fails fast when it cannot connect to MongoDB.

## First administrator

Public registration always creates a student. Do not make a user an administrator through a public request. In a local development database, promote a trusted account with the Mongo shell:

```javascript
use daloonline
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

Log out and back in after changing a role. Production provisioning should use a one-time, audited operator command instead of an exposed endpoint.

## Administrator, teachers, video and payments

Create a regular account, then promote it in `mongosh` using the command above. Sign out and back in so the JWT has the administrator role. Students can apply to teach from their dashboard; admins review applications and course proposals.

For live classes, set `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` in `backend/.env`. The API will not issue tokens without all three. The UI supports audio, camera, and screen share after joining a valid LiveKit deployment.

For profile photos, course PDFs, and private payment receipts, configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend environment. Payment receipts are stored as authenticated Cloudinary assets and served through the admin-only API; they are not written to Render's temporary filesystem.

Admins can add receiving account details from the dashboard under **Payments**. Students select an active account, create a pending payment request, and upload a JPG, PNG, or WebP receipt (up to 8 MB). An administrator reviews the receipt and verifies or rejects the request; verification unlocks enrollment. These are manual payment instructions and review, not automatic gateway checkout. Real Telebirr, Chapa, Stripe, or PayPal checkout still requires provider credentials and verified webhooks. Teachers can publish written assignments and exams from **Assignments**, students submit answers there, and teachers grade submissions with feedback. The dashboard includes language selection, text-size controls, a knowledge management workspace for academy taxonomies, attached PDF/image resources, and public updates, plus downloadable completion certificates. Google and Facebook sign-in are optional and require provider IDs. Resend account notifications send a welcome email at registration and a sign-in alert after login when configured.
