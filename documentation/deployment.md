# Deployment notes

This repository is configured for local development only. A production deployment needs separate build-time frontend configuration and persistent Node hosting for the API and Socket.IO. Configure `VITE_API_URL`, `CLIENT_ORIGIN`, `MONGODB_URI`, and `JWT_SECRET` through each host's secret manager. Use HTTPS and a managed database network policy.

The current Socket.IO events are a demonstration foundation, not an authorized classroom or private conversation system. Do not expose them publicly. Configure and test origin, authentication, room membership checks, persistence, abuse controls, and a managed media SFU before enabling real-time features. Payments, OAuth and file storage need provider credentials and verified callbacks; none are enabled here.
