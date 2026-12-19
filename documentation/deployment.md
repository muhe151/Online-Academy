# Production deployment guide

This is a Vite/React frontend plus an Express API that runs Socket.IO and connects to MongoDB. Deploy the frontend to Vercel and the backend to a persistent Node.js host such as Render, Railway, or Fly.io. Do not deploy the Express server as a Vercel Function: Socket.IO needs a long-running process and WebSocket support. LiveKit remains a separate media service and is not replaced by the API host.

## Before you start

1. Review and commit the project to a private GitHub repository. Confirm `.env`, `backend/.env`, build output, logs, and uploads are not committed. The repository has a root npm workspace lockfile; deploy Vercel from the repository root.
2. Back up the current local MongoDB database. In MongoDB Atlas, create a project and cluster, create a database user with a strong unique password, and add the backend host's outbound IP addresses under **Security → Network Access** when the host provides stable addresses. Otherwise use the narrowest temporary allowlist available and revisit it before launch. Atlas requires both an allowed IP and a database user. Use **Connect → Drivers** to copy the Atlas connection URI for `MONGODB_URI`; URL encode special characters in the username/password. [Atlas connection steps](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/) · [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/).
3. Create a persistent disk/volume on the backend host and mount it to a directory such as `/var/data/daloonline-uploads`. Configure `UPLOAD_DIR` to that exact mount path. Receipts, teacher application documents, homepage images, and knowledge materials still use this directory. Profile pictures and course lesson PDFs are stored in Cloudinary. A temporary container filesystem loses uploads during restarts or deploys. For example, [Render documents that its normal filesystem is ephemeral and its persistent disks preserve files under the mount path](https://render.com/docs/disks); verify that your chosen host provides the same guarantee. Copy existing local files under `backend/uploads/` to the mounted directory before switching production traffic, and migrate existing MongoDB data separately if you need to retain local users and courses.
4. Provision a LiveKit project (or use your existing LiveKit deployment). Keep its WebSocket URL and API credentials in the backend host's secret manager. Never place the LiveKit API secret in a `VITE_` variable.

## GitHub

1. In GitHub, choose **New repository**, give it a name, select **Private**, and create it without adding a README or license if your local project already has those files.
2. In a terminal opened in this project folder, run `git status --short` and review every file before pushing. Confirm no `.env`, `backend/.env`, secret, local database dump, `node_modules`, `frontend/dist`, or `backend/uploads` will be committed.
3. If this project folder is not already a Git repository, run `git init` and `git branch -M main`. Then run `git add .` and `git commit -m "Prepare DaloOnline deployment"`.
4. Run `git remote -v`. If no `origin` is listed, add the URL shown by GitHub with `git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git`. If an `origin` already exists, keep it or update it to the new GitHub URL with `git remote set-url origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git`.
5. Push with `git push -u origin main`. If Git reports that the current branch is not `main`, run `git branch --show-current` and push that branch instead. Check the GitHub file list after the push to confirm that private data and local uploads are absent.

## Backend host

Use a host that keeps a long-lived Node.js process, supports WebSockets, and offers durable storage. A concrete example is Render; [its web services support Express, WebSockets, persistent disks, and health checks](https://render.com/docs/web-services). Render persistent disks are available on paid web services, so choose a host/plan that includes persistent storage before relying on uploads.

1. In Render, choose **New → Web Service**, connect GitHub, and select this repository. Use Node 20 or later. Leave **Root Directory** blank (the repository root), set **Build Command** to `npm install`, and **Start Command** to `npm run start --workspace backend`.
2. Set **Health Check Path** to `/api/health`. Keep one persistent service instance to start; scale Socket.IO horizontally only after configuring a shared Socket.IO adapter and sticky sessions. This app currently uses in-process Socket.IO and therefore expects one persistent API process.
3. In the service's **Disk** settings (or during setup), add a persistent disk mounted at `/var/data/daloonline-uploads`. Set `UPLOAD_DIR` to that exact path. Do not deploy before the disk is mounted and existing uploads have been copied if applicable.
4. Add backend variables from the next section and create the service. Save the deployed HTTPS API origin, for example `https://your-api.onrender.com`. If using Railway, Fly.io, or another host, use its equivalent Node service, WebSocket, volume, environment variable, and health check settings.

## Vercel frontend

1. In Vercel, import the GitHub repository. Vercel supports configuring a monorepo root and output directory in project build settings; see [Vercel build settings](https://vercel.com/docs/deploy-button/build-settings).
2. Set **Root Directory** to the repository root. Select Vite if Vercel does not detect it automatically.
3. Use install command `npm install`, build command `npm run build`, and output directory `frontend/dist`.
4. Add `VITE_API_URL=https://your-api.examplehost.com/api`. Add `VITE_SOCKET_URL=https://your-api.examplehost.com` only if Socket.IO runs at a different origin than the API. Vite variables are public and embedded in the browser build; never put secrets in them.
5. Deploy. The root `vercel.json` supports the repository-root setup above. If you instead set Vercel's **Root Directory** to `frontend`, the matching `frontend/vercel.json` handles direct page refreshes and the favicon. Copy the Vercel production domain, for example `https://your-site.vercel.app`.
6. Add that exact domain to the backend `CORS_ORIGINS` variable and redeploy/restart the backend. For a custom domain, include both production origins, comma-separated, e.g. `https://your-site.vercel.app,https://www.example.com`. Do not add a trailing slash. Preview domains are not automatically allowed; add specific preview origins only if you need them.

## Backend environment variables

Set these in the backend host's environment/secret manager, not in GitHub files:

| Variable | Production value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Leave unset if the host supplies it; otherwise use the host's required port. |
| `MONGODB_URI` | MongoDB Atlas connection URI for the production database. |
| `JWT_SECRET` | A randomly generated secret with at least 32 characters. Use a different secret from local development. |
| `CORS_ORIGINS` | Comma-separated exact HTTPS frontend origins, including any custom domain. |
| `UPLOAD_DIR` | Required persistent mounted disk path for local uploads that are not stored in Cloudinary, such as `/var/data/daloonline-uploads`. Production startup fails if it is missing. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary product environment name. Required for profile photo and course lesson PDF uploads. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. Keep it server-side. |
| `LIVEKIT_URL` | Existing LiveKit project's `wss://...` WebSocket URL. |
| `LIVEKIT_API_KEY` | Existing LiveKit API key. |
| `LIVEKIT_API_SECRET` | Existing LiveKit API secret. |
| `GOOGLE_CLIENT_ID` | Google OAuth web client ID. Must match frontend `VITE_GOOGLE_CLIENT_ID`. |
| `FACEBOOK_APP_ID` | Facebook app ID. Must match frontend `VITE_FACEBOOK_APP_ID`. |
| `FACEBOOK_APP_SECRET` | Facebook app secret. Keep it server-side. |
| `RESEND_API_KEY` | Optional Resend API key for account welcome and sign-in notification emails. |
| `EMAIL_FROM` | Optional verified sender, such as `Dalo Academy <accounts@example.com>`. Set with `RESEND_API_KEY` to enable email delivery. |
| `PAYMENT_CURRENCY` | Existing configured currency, if you want to override the default. |
| `EXAM_DASHBOARD_RETENTION_HOURS` | Optional existing exam display setting. |
| `COURSE_EXAM_PASS_PERCENT` | Optional existing certificate pass threshold. |

`CLIENT_ORIGIN` is still supported for a single origin; `CORS_ORIGINS` is recommended for production and takes precedence. The backend rejects production startup if MongoDB, a 32-character JWT secret, or an allowed frontend origin is missing. Rotate credentials through the provider consoles if they are ever exposed.

Email/password login and registration work alongside optional Google and Facebook sign-in. The app uses Google Identity Services ID tokens and the Facebook JavaScript SDK, so no OAuth callback URL is needed. Also configure frontend `VITE_GOOGLE_CLIENT_ID` and/or `VITE_FACEBOOK_APP_ID` in Vercel, matching the backend IDs above, then rebuild. Add the deployed frontend domain to each provider's authorized JavaScript origins or app domains. Resend welcome emails are sent after registration and sign-in notifications after login; configure both email variables above to enable delivery. Payments currently support manual payment instructions and administrator receipt review, not provider checkout/webhooks.

## Connecting and checking the deployment

1. Open `https://your-api.examplehost.com/api/health`; expect JSON with `status: "ok"`.
2. Confirm the frontend uses `VITE_API_URL` and the backend allows the Vercel production domain. If changing a Vite variable, create a new Vercel deployment because it is read at build time.
3. Register a test student and sign in. Confirm refresh returns to the same page and the dashboard loads. Promote a separate trusted test account to teacher/admin using a one-time operator process or a controlled Atlas update; never add public role promotion.
4. Publish a test course, enroll as a student, add a lesson/material, and test assignment/exam submission and a certificate where applicable.
5. Test chat from two signed-in browsers. Socket.IO requires the persistent backend to remain running; verify that CORS permits the exact Vercel origin and inspect browser network logs for a WebSocket connection.
6. Schedule a LiveKit classroom and join as an enrolled student and assigned teacher. Check audio, camera, and screen sharing. Verify that the backend has the correct LiveKit URL/key/secret and that the LiveKit project permits the clients' network access.
7. Upload a profile image, teacher application document, receipt, course PDF, and knowledge resource. Restart/redeploy the backend and confirm they still load. This validates the persistent disk mount.
8. Test role permissions with distinct student, teacher, and admin accounts. Do not use real learner data until backups, access controls, monitoring, and the application's chat moderation and operational policies have been reviewed.

There are no scheduled backend jobs in the current source. Chat history polling is initiated by the browser, not a server scheduler. Background workers are not required for the current feature set.

## Existing feature limits to review

The Socket.IO lounge authenticates connected users with JWTs and stores messages, but it is one shared public room. It is not private messaging, and the current app does not include a full moderation or abuse-response system. Review moderation and operational controls before inviting real learners. OAuth callbacks and automated payment-provider webhooks are also not implemented, as noted above.
