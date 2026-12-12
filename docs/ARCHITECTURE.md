# Architecture

```
 Mobile app (Expo: iOS / Android / web)          Admin console (/admin, static HTML+JS)
            │  HTTPS + JWT                                   │  HTTPS + JWT (admin role)
            ▼                                                ▼
 ┌──────────────────────────── backend (Express, TypeScript) ───────────────────────────┐
 │ routes/      auth · uploads · design · tryon · stylist · wardrobe · orders · user · admin │
 │ middleware/  JWT auth (token version = revocation), admin guard, zod validation errors  │
 │ services/    jobs (in-process queue)  ai/ (Claude + Replicate + preview)  storage  email  │
 └───────────────┬───────────────────────────┬──────────────────────────┬──────────────────┘
                 ▼                           ▼                          ▼
             MongoDB                 Local disk (uploads/)        Replicate API / Claude API / SMTP
```

## Data model (MongoDB)

| Collection | Purpose |
| :--- | :--- |
| `users` | Account, bcrypt password hash, role, credits, style profile, measurements, favourites, reset code hash and expiry, token version |
| `designs` | Generated or customized designs (owned by a user) and the public lookbook (`isPublic`). `isPreview` marks sample images. |
| `jobs` | AI jobs with stages, progress, credits charged, result and error |
| `tryonresults` | Virtual try-on outputs |
| `wardrobeitems` | A client's own garments |
| `orders` | Commission requests: design snapshot, measurements, address, status history, payment status |
| `uploads` | Every stored file and its owner, used for access checks and privacy deletion |

## Request flow: AI design

1. `POST /api/design/generate` validates the input, **atomically deducts credits**, creates a `job` and returns `202 { jobId }`.
2. The job runner (max 2 concurrent) moves through real stages:
   - Claude writes 4 distinct concepts as structured JSON (title, description, image prompt, configuration restricted to the allowed option values);
   - Replicate (FLUX) renders each concept; outputs are downloaded into `uploads/` because Replicate URLs expire;
   - designs are saved with a price quote from `services/pricing.ts`.
3. The app polls `GET /api/design/job/:id` until `completed` or `failed`. On failure the credits are refunded. Jobs interrupted by a restart are failed and refunded at start-up.

Image-to-design and fabric-to-design add a Claude vision analysis step first. Try-on uploads the portrait and garment image to Replicate's file API and runs the try-on model.

## Security

- Passwords: bcrypt (cost 12). Login uses a constant-time path for unknown emails.
- JWT carries the user id and a `tokenVersion`; password change/reset and "sign out everywhere" bump the version, revoking old tokens.
- Password reset: random 6-digit code, stored hashed, expires in 15 minutes, 5 attempts max, and the same response whether or not the email exists.
- Every query is scoped to the signed-in user; other users' designs, jobs and files return 404.
- Uploads: images only (type and magic bytes checked), 10 MB max, random 128-bit file names. AI requests only accept images the user uploaded.
- Helmet security headers with a strict Content-Security-Policy, CORS allowlist in production, rate limits (stricter on auth and AI generation), 1 MB JSON limit, and no stack traces in production responses.
- Production start-up refuses to run without `JWT_SECRET`, `MONGODB_URI` and SMTP.

## Mobile app

- `src/services/api.ts`: axios client; adds the token, signs the user out on 401, and turns errors into readable messages; `uploadImage()` handles multipart uploads on native and web.
- `src/services/tokenStorage.ts`: token in Keychain/Keystore (`expo-secure-store`), `localStorage` on web.
- `app/_layout.tsx`: auth gate. The session is restored on launch; signed-out users can only reach splash, onboarding and auth screens.
- Stores (`src/store/*`) talk to the API only; there is no offline fake data.
