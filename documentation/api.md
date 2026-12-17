# API reference (current)

Base URL: `http://localhost:5000/api` locally; production uses the API host's `/api` URL configured by `VITE_API_URL`. JSON request and response bodies. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Process health check |
| POST | `/auth/register` | Public | Create student account (`name`, `email`, `password`, optional `country`, `language`) |
| POST | `/auth/login` | Public | Verify credentials and return short-lived JWT (`email`, `password`) |
| GET | `/auth/me` | Authenticated | Read current account |
| GET | `/courses` | Public | List published courses; filters: `category`, `language`, `level`, `maxPrice` |
| GET | `/courses/:id` | Public | Read a published course |
| POST | `/courses` | Teacher/admin | Create a course; teacher-created courses remain unpublished pending admin review |
| POST | `/courses/enrollment/:id` | Authenticated | Enroll in a free published course; paid course returns HTTP 402 |
| GET | `/platform/dashboard` | Authenticated | Role-specific student, teacher, or admin overview |
| POST | `/platform/teachers/apply` | Student | Submit qualifications for admin review |
| PATCH | `/platform/admin/teachers/:id` | Admin | Approve or reject a teacher application |
| PATCH | `/platform/admin/courses/:id` | Admin | Approve or reject a teacher course proposal |
| POST | `/platform/payments` | Student | Create pending manual bank-transfer payment |
| PATCH | `/platform/admin/payments/:id` | Admin | Verify/reject payment; approval activates enrollment |
| POST | `/platform/courses/:id/topics/:lessonId/pdf` | Course teacher/admin | Attach/replace a PDF on a course topic (20 MB maximum) |
| GET | `/platform/materials/:filename` | Enrolled student, course teacher, admin | Stream an authorized PDF |
| POST | `/courses/:id/lessons` | Course teacher/admin | Add a named topic with a validated YouTube lesson URL |
| POST | `/platform/classrooms` | Teacher/admin | Schedule a classroom |
| GET | `/platform/classrooms` | Authenticated | List upcoming, live, completed, and cancelled classes available to the current role |
| PATCH | `/platform/classrooms/:id` | Course teacher/admin | Edit an upcoming classroom or cancel it |
| DELETE | `/platform/classrooms/:id` | Course teacher/admin | Delete a classroom and its matching LiveKit room |
| POST | `/platform/classrooms/:id/token` | Enrolled student, assigned teacher, admin | Mint a short-lived LiveKit token (requires provider configuration) |
| GET | `/platform/classrooms/:id/participants` | Course teacher/admin | List participants in a LiveKit classroom |
| POST | `/platform/classrooms/:id/end` | Course teacher/admin | End the LiveKit session while retaining the classroom record |
| GET | `/platform/study-rooms` | Authenticated | List permanent rooms the current user may access |
| POST | `/platform/study-rooms` | Student/teacher/admin | Create a permanent private or course study room |
| POST | `/platform/study-rooms/join` | Student/teacher/admin | Join a private room using its invite code |
| POST | `/platform/study-rooms/:id/token` | Authorized room member, eligible course student or teacher, admin | Mint a short-lived LiveKit token for a study room |
| DELETE | `/platform/study-rooms/:id` | Room creator/admin | Permanently delete the study room and its matching LiveKit session |
| GET | `/platform/chat/history` | Authenticated | Read recent persisted public-lounge messages |

Bank-transfer verification is manual. Other provider checkout/webhooks, moderation controls, and assessment CRUD are not yet implemented.
