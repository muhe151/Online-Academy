# Dalo Academy

A from-scratch online learning platform starter with a React/Vite frontend and an Express API backed by **local MongoDB**.

## Run locally

Requirements: Node.js 20+, npm, and MongoDB Community Server running on `127.0.0.1:27017`.

1. Copy `backend/.env.example` to `backend/.env` and replace `JWT_SECRET` with a long random value.
2. From this folder run `npm install`.
3. Run `npm run dev` to start the API at `http://localhost:5000` and frontend at `http://localhost:5173`.
4. Open the frontend. The public catalog reads published courses from MongoDB; an empty database starts with an empty catalog.

The frontend supports `VITE_API_URL` (defaults to `http://localhost:5000/api`). Backend configuration is documented in `documentation/installation.md`.

For deployment to Vercel with a persistent Express/Socket.IO backend, MongoDB Atlas, and durable upload storage, follow [`documentation/deployment.md`](documentation/deployment.md). Keep production secrets in the hosting providers' environment settings, not in source files.

## Implemented foundation

- Responsive landing and course catalog UI, course category filtering, search, and registration/login screens.
- Express API with local Mongoose connection, user registration and login, JWT bearer auth, role middleware, rate limiting, Helmet, CORS, and structured errors.
- Student, teacher, and administrator dashboards with teacher application review, course proposal approval, and payment review.
- Teacher course proposals, YouTube lesson URLs, private PDF upload/delivery, free enrollment, and manual bank-transfer payment records.
- Teacher course management with editable details, lesson management, learner rosters, and safe archive/delete rules. Admins can search and suspend/reactivate accounts.
- Student lesson completion tracking with enrollment progress and completion status.
- Teacher managed course assignments and exams with written student submissions, due dates, teacher grading, and feedback.
- Admin managed payment accounts and instructions, student receipt image uploads, and administrator verification before paid enrollment.
- Admin managed knowledge entries for categories, subjects, languages, programs, curricula, grades, textbooks, chapters, learning levels and paths, resources, and announcements. Published entries feed the homepage discovery sections and course options. Admins can attach, replace, and remove PDF or image materials up to 25 MB; attached files are only available to learners while their entry is published.
- Student completion certificates with exam requirements when published exams exist, plus a downloadable PDF certificate.
- Persisted Socket.IO community chat throughout the signed-in website and scheduled course classrooms with signed LiveKit tokens, audio/video controls, and screen sharing when configured.
- Persisted English, Afaan Oromo, Amharic, and Arabic language preferences, right-to-left direction for Arabic, and adjustable interface text scaling.
- Paid enrollment unlocks only after an administrator verifies the receipt. Admin configured methods are manual instructions; automatic Telebirr, Chapa, Stripe, and PayPal checkout still needs provider credentials and webhooks.

This is an advanced local foundation, not a complete production platform. Google and Facebook sign-in are implemented and require provider configuration. Optional Resend email sends welcome and sign-in notifications; email verification and password recovery, real payment gateway checkout/webhooks, and broader moderation tools still need implementation. Payment methods in the dashboard are admin configured payment instructions with manual receipt review. LiveKit rooms require a deployed LiveKit service and keys. Review security and operational settings before using real learner data.

## Administrator and LiveKit

Register an account through the site, then promote it locally with the Mongo shell command in `documentation/installation.md`. Log out and back in so the new role is reflected in the JWT. To use video rooms, set `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` in `backend/.env` using credentials from your LiveKit deployment. Without those values, token requests are refused.

## Layout

```text
frontend/       React + Vite client
backend/        Express + Socket.IO + Mongoose API
documentation/  local setup, API and deployment notes
```
#
