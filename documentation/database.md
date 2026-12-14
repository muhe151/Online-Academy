# Database setup

The app uses Mongoose and local MongoDB by default. Start MongoDB Community Server, then set `MONGODB_URI=mongodb://127.0.0.1:27017/daloonline` in `backend/.env`. MongoDB creates the database and collections on first write. User email and student/course enrollment pairs have unique indexes. Models are in `backend/models/`.

For production, configure backups, a restricted database user, TLS, and network rules for the chosen host. Do not expose MongoDB publicly or commit credentials.
