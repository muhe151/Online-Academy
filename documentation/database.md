# Database setup

The app uses Mongoose and local MongoDB by default. Start MongoDB Community Server, then set `MONGODB_URI=mongodb://127.0.0.1:27017/daloonline` in `backend/.env`. MongoDB creates the database and collections on first write. User email and student/course enrollment pairs have unique indexes. Models are in `backend/models/`.

For production, configure backups, a restricted database user, TLS, and network rules for the chosen host. Do not expose MongoDB publicly or commit credentials.

## Classrooms and study rooms

`Classroom` records represent scheduled course sessions. The existing `startsAt`, course, teacher, room name, and status fields remain intact; new records also store an end time, description, time zone, and participant limit. Completed and cancelled classrooms remain in MongoDB until an authorized course teacher or administrator deletes them. Older records without an `endsAt` value remain readable and can be edited to add one.

`StudyRoom` records represent permanent student collaboration rooms. Each stores its creator, optional course, members, privacy mode, invite code, stable LiveKit room name, and last activity. Leaving the LiveKit session does not delete the MongoDB record. Only the creator or an administrator can delete the record.

The new models and indexes are created by Mongoose when the backend connects. Existing users, courses, enrollments, and classroom records are not deleted or rewritten by this addition.

Payment receipts keep their existing private `/receipts/:filename` API reference. New uploads store Cloudinary's authenticated asset ID and image format in `proofCloudinaryId` and `proofFormat`; the admin-only route streams a short-lived signed download. Older receipts without a Cloudinary ID continue to use their existing local file reference.

## Course lesson content

Course lessons continue to use the existing embedded lesson records and IDs. Lesson records can now also include up to 20,000 characters of written content and up to 10 HTTPS learning-resource links. Existing video and PDF fields remain supported, and older lessons without the new fields remain valid. No lesson migration is needed.
