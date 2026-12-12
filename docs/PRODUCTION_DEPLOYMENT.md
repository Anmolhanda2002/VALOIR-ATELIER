# Production deployment

## Checklist

- [ ] MongoDB: a managed cluster (e.g. MongoDB Atlas) with backups enabled. Set `MONGODB_URI`.
- [ ] `JWT_SECRET`: 48+ random bytes: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- [ ] `NODE_ENV=production`
- [ ] SMTP provider (Postmark, SES, SendGrid, Mailgun...). Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and a verified `MAIL_FROM`.
- [ ] `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (you can remove the password from the environment after the first start; the account stays).
- [ ] AI keys (`REPLICATE_API_TOKEN`, `ANTHROPIC_API_KEY`) with spending limits; replace the non-commercial try-on model (see AI_MODEL_SETUP.md).
- [ ] HTTPS in front of the server (reverse proxy or platform TLS) and `TRUST_PROXY=true`.
- [ ] `CORS_ORIGINS` if a browser app on another domain calls the API.
- [ ] Persistent disk or shared storage for `UPLOADS_DIR`, included in backups.
- [ ] Privacy policy and terms published, and linked from the app stores.

The server refuses to start in production without `JWT_SECRET`, `MONGODB_URI` and `SMTP_HOST`. Preview mode is off by default in production.

## Build and run the API

```bash
cd backend
npm ci
npm run build
NODE_ENV=production node dist/server.js
```

Run it under a process manager (systemd, PM2, or a container platform) with restart-on-failure. Health check: `GET /health` (returns 503 if the database is disconnected).

### Example Dockerfile

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build && npm prune --omit=dev
ENV NODE_ENV=production PORT=5000 UPLOADS_DIR=/data/uploads
VOLUME /data/uploads
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

### Scaling notes

- AI jobs run in-process (max 2 at a time per instance). Jobs interrupted by a restart are refunded. For several instances, all must share `UPLOADS_DIR` (or move storage to S3 in `services/storage.ts`), and a job is processed by the instance that received it.
- Rate limits are per instance and in memory. Behind several instances, add a shared store (e.g. `rate-limit-redis`) or rate-limit at the proxy.

## Web app

```bash
cd mobile && npm ci --legacy-peer-deps && npm run build:web
```

This writes the web build to `backend/public/app`, served at `/app` on the same domain as the API. Rebuild before each deploy of the backend.

## Mobile apps (App Store / Play Store)

1. Set `EXPO_PUBLIC_API_URL=https://api.your-domain.com` for the build (in `eas.json` env or `mobile/.env`).
2. Update `ios.bundleIdentifier`, `android.package`, the icon and the splash in `mobile/app.json`.
3. `npm i -g eas-cli && eas login && eas build:configure`, then `eas build --platform all` and `eas submit`.
4. Both stores require a privacy policy URL, and Apple requires in-app account deletion (provided in Settings).

## Operations

- **Orders**: Admin → Orders → Manage: move through review, production, quality check, shipped and delivered, set the final price, mark payment, add tracking, and email the client.
- **Credits**: Admin → Clients → Adjust credits (e.g. after a client pays for a credit pack).
- **Monitoring**: watch `/health`, server logs (`[jobs] ... failed`, `[error]`), and the "Failed jobs (24h)" metric.
