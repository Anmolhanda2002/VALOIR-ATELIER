# Local development

## Prerequisites

- Node.js 20 or newer
- For phone testing: Expo Go on the device, same Wi-Fi as your computer
- MongoDB is optional (see below)

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

What happens on start-up:

1. **Database**: if `MONGODB_URI` is empty, an embedded MongoDB starts on port 27027 with data in `backend/.data/mongo`. The first run downloads the MongoDB binary (about 900 MB, cached afterwards). To use your own server, set `MONGODB_URI=mongodb://localhost:27017/valoir` (or an Atlas URI).
2. **Seed**: the six lookbook designs are added if missing. If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, that admin account is created (or promoted).
3. **Jobs** interrupted by the last shutdown are refunded.

The start-up banner shows whether each AI feature is `live`, `preview` or `off`, and whether email is configured.

### Email in development

Without `SMTP_HOST`, emails (password-reset codes, order confirmations) are printed in the server console. To test real delivery, use any SMTP provider or a local catcher such as Mailpit (`SMTP_HOST=localhost`, `SMTP_PORT=1025`).

### Tests

```bash
npm test          # end-to-end API tests on a temporary in-memory database, AI in preview mode
npm run typecheck
```

## Mobile app

```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```

- `w` opens the web build at http://localhost:8081/app
- `a` opens an Android emulator
- Scan the QR code with Expo Go for a physical phone

The app finds the API automatically (same host on web, the Expo host IP on devices, `10.0.2.2` on the Android emulator). To override, create `mobile/.env` with `EXPO_PUBLIC_API_URL=http://<ip>:5000`.

### Web build served by the backend

```bash
cd mobile
npm run build:web     # exports to backend/public/app
```

The backend then serves the web app at http://localhost:5000/app.

## Useful requests

```bash
curl http://localhost:5000/health
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test Client","email":"test@example.com","password":"Secret123"}'
```
