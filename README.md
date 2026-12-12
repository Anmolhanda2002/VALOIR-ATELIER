<div align="center">

<img src="docs/readme/header.svg" alt="VALOIR ATELIER: AI couture design, virtual try-on and bespoke commissions" width="100%">

<br>

**Design couture with AI. See it on yourself. Commission it from the atelier.**

<br>

<a href="#-quick-start"><img alt="Expo" src="https://img.shields.io/badge/Expo_52-0A0A0B?style=for-the-badge&logo=expo&logoColor=D4AF37"></a>
<a href="#-quick-start"><img alt="React Native" src="https://img.shields.io/badge/React_Native-0A0A0B?style=for-the-badge&logo=react&logoColor=D4AF37"></a>
<a href="#-architecture"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-0A0A0B?style=for-the-badge&logo=typescript&logoColor=D4AF37"></a>
<a href="#-architecture"><img alt="Express" src="https://img.shields.io/badge/Express-0A0A0B?style=for-the-badge&logo=express&logoColor=D4AF37"></a>
<a href="#-architecture"><img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-0A0A0B?style=for-the-badge&logo=mongodb&logoColor=D4AF37"></a>
<a href="#-the-ai-behind-it"><img alt="Claude" src="https://img.shields.io/badge/Claude-0A0A0B?style=for-the-badge&logo=anthropic&logoColor=D4AF37"></a>
<a href="#-the-ai-behind-it"><img alt="Replicate" src="https://img.shields.io/badge/Replicate_FLUX-0A0A0B?style=for-the-badge&logo=replicate&logoColor=D4AF37"></a>

<br><br>

<a href="#-features"><b>Features</b></a> &nbsp;·&nbsp;
<a href="#-screens"><b>Screens</b></a> &nbsp;·&nbsp;
<a href="#-how-a-design-is-made"><b>How it works</b></a> &nbsp;·&nbsp;
<a href="#-quick-start"><b>Quick start</b></a> &nbsp;·&nbsp;
<a href="#-architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
<a href="#-documentation"><b>Docs</b></a>

<br><br>

<img src="docs/readme/showcase.jpg" alt="VALOIR ATELIER app screens: create with AI, design results, home, customization studio and commission order" width="100%">

</div>

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ What is VALOIR ATELIER?

VALOIR ATELIER is a luxury fashion platform that turns an idea into a made-to-measure garment.

A client describes a look, shares an inspiration photo or a fabric swatch, and the AI designer returns **four original couture concepts** rendered as editorial photographs. The client refines the design in a customization studio, tries it on with their own portrait, chats with an AI stylist that knows their wardrobe, and sends the finished design to the atelier as a **commission request**. The atelier runs the business from a web **admin console**.

<table>
<tr>
<td width="52%" valign="top">

### See it in motion

From the home screen to a finished set of concepts in a few taps:

1. **Describe** the look in your own words, then pick occasion, style, garment, fabric and colour.
2. **Generate.** The progress screen shows the real job stages as they run.
3. **Browse** four bespoke concepts, each priced and ready to refine.
4. **Customize, try on or commission** with one tap.

> Captured from the real app running locally in **preview mode** (no AI keys), so the renders are the built-in sample lookbook.

</td>
<td width="48%" align="center">
<img src="docs/readme/demo.gif" alt="Animated walkthrough: home, create with AI, generating, design results" width="330">
</td>
</tr>
</table>

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ Features

<table>
<tr>
<td width="33%" valign="top">

#### ✦ AI designer
Text-to-design, inspiration-photo-to-design and fabric-swatch-to-design. Every request creates **4 original concepts** rendered as editorial images.

</td>
<td width="33%" valign="top">

#### ✎ Customization studio
Change garment, neckline, sleeves, length, fit, fabric, colour, pattern and details, then re-render the look.

</td>
<td width="33%" valign="top">

#### ◈ Virtual try-on
Put a design on your own portrait, with a before/after slider and a clear fit disclaimer.

</td>
</tr>
<tr>
<td valign="top">

#### ❖ AI stylist
A chat stylist that knows your style profile, wardrobe and favourites, and can turn a suggestion into a design.

</td>
<td valign="top">

#### ▦ Digital wardrobe
Photograph the clothes you own and get outfits built from them.

</td>
<td valign="top">

#### ✂ Commissions
Price quote, measurements and shipping address. Orders are **quote requests**: no payment is taken in the app; the atelier confirms price and payment with the client.

</td>
</tr>
<tr>
<td valign="top">

#### ◎ Credits
New accounts get **20 credits** (design 2 · customize 1 · try-on 3). Admins can top up, and failed AI jobs are **refunded automatically**.

</td>
<td valign="top">

#### ⛨ Privacy &amp; accounts
Email sign-up, reset by emailed 6-digit code, sign out of all devices, one-tap deletion of photos and try-on history, and full account deletion.

</td>
<td valign="top">

#### ▣ Admin console
Live metrics, AI service status, order pipeline (status, payment, final price, tracking, client emails), client credits and roles, AI job log and every design.

</td>
</tr>
</table>

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ Screens

<div align="center">

| Welcome | Sign in | Home | Create with AI |
| :---: | :---: | :---: | :---: |
| <img src="docs/readme/screens/onboarding.jpg" width="200" alt="Onboarding"> | <img src="docs/readme/screens/login.jpg" width="200" alt="Sign in"> | <img src="docs/readme/screens/home.jpg" width="200" alt="Home"> | <img src="docs/readme/screens/create.jpg" width="200" alt="Create with AI"> |
| **Generating** | **Design ready** | **Customization studio** | **Explore the atelier** |
| <img src="docs/readme/screens/generating.jpg" width="200" alt="Generating"> | <img src="docs/readme/screens/results.jpg" width="200" alt="Design results"> | <img src="docs/readme/screens/customize.jpg" width="200" alt="Customization studio"> | <img src="docs/readme/screens/explore.jpg" width="200" alt="Explore"> |
| **Design detail** | **My designs** | **Commission order** | **Client profile** |
| <img src="docs/readme/screens/design-detail.jpg" width="200" alt="Design detail"> | <img src="docs/readme/screens/my-designs.jpg" width="200" alt="My designs"> | <img src="docs/readme/screens/checkout.jpg" width="200" alt="Commission order"> | <img src="docs/readme/screens/profile.jpg" width="200" alt="Profile"> |

</div>

### Virtual try-on &nbsp;·&nbsp; AI stylist

<table>
<tr>
<td width="50%" align="center">
<img src="docs/readme/tryon.gif" alt="Animated before and after virtual try-on comparison" width="340"><br>
<sub>Before / after comparison, as in the try-on result screen (sample preview images).</sub>
</td>
<td width="25%" align="center">
<img src="docs/readme/screens/tryon.jpg" alt="Try-on screen" width="200"><br>
<sub>Try-on: your photo and pose guidance</sub>
</td>
<td width="25%" align="center">
<img src="docs/readme/screens/stylist-chat.jpg" alt="AI stylist chat" width="200"><br>
<sub>AI stylist chat</sub>
</td>
</tr>
</table>

### Admin console

<div align="center">
<img src="docs/readme/screens/admin-overview.jpg" alt="Admin console overview: clients, designs, try-ons, orders, quoted value and AI service status" width="100%">
<br><br>
<img src="docs/readme/screens/admin-orders.jpg" alt="Admin console orders: order number, client, design, quote, payment and status" width="100%">
</div>

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ How a design is made

<img src="docs/readme/pipeline.svg" alt="Your brief, then 4 concepts written by Claude, then editorial renders by FLUX, then quote and commission" width="100%">

1. `POST /api/design/generate` validates the brief, **atomically deducts credits**, creates a job and returns `202 { jobId }`.
2. The in-process job runner (2 at a time) moves through real stages:
   - **Claude** writes 4 distinct concepts as structured JSON, restricted to the allowed garment options;
   - **FLUX on Replicate** renders each concept; images are copied into `uploads/` because Replicate URLs expire;
   - designs are saved with a price quote from `services/pricing.ts`.
3. The app polls `GET /api/design/job/:id` until the job completes. **If it fails, the credits are refunded.** Jobs interrupted by a restart are failed and refunded at start-up.

Photo and fabric requests add a Claude vision step first. Try-on sends the portrait and garment image to the try-on model on Replicate.

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ The AI behind it

| Capability | Model | Configured by |
| :--- | :--- | :--- |
| Design concepts, stylist chat, photo &amp; fabric analysis | Claude (`claude-opus-5-5` by default) | `ANTHROPIC_API_KEY`, `CLAUDE_MODEL` |
| Editorial design renders | `black-forest-labs/flux-schnell` | `REPLICATE_API_TOKEN`, `REPLICATE_IMAGE_MODEL` |
| Virtual try-on | `cuuupid/idm-vton` | `REPLICATE_TRYON_MODEL` |

> [!IMPORTANT]
> `cuuupid/idm-vton` is licensed for **non-commercial use only**. Switch to a commercially licensed try-on model before charging customers.

### Preview mode

No keys? No problem. In **preview mode** (on by default in development, off in production) every AI feature returns sample lookbook images, clearly badged *Sample preview* in the app, so you can test every flow at no cost. With `AI_PREVIEW_MODE=false` and no keys, AI features return a clear "not configured" error instead.

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ Quick start

**Requirements:** Node.js 20+. MongoDB is optional in development: without `MONGODB_URI` the server starts an embedded MongoDB stored in `backend/.data/` (the first start downloads it, about 900 MB).

**1. API server** → http://localhost:5000

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# set ADMIN_EMAIL / ADMIN_PASSWORD to create your admin login
# add REPLICATE_API_TOKEN and ANTHROPIC_API_KEY for real AI (optional)
npm run dev
```

**2. Mobile app** (in another terminal)

```bash
cd mobile
npm install --legacy-peer-deps
npx expo start              # press w (web), a (Android), or scan the QR code with Expo Go
```

> [!TIP]
> On Windows, double-click **`start-all.bat`** to launch both.

| | URL |
| :--- | :--- |
| Admin console | http://localhost:5000/admin |
| Health check | http://localhost:5000/health |
| Mobile app (web) | http://localhost:8081 |

- Password-reset emails print in the server console until SMTP is configured.
- On a physical phone, the app finds the server automatically on the same Wi-Fi. If it can't, set `EXPO_PUBLIC_API_URL=http://<your-PC-IP>:5000` in `mobile/.env` and allow port 5000 through the firewall.

### Tests

```bash
cd backend && npm test          # 19 end-to-end API tests on a temporary database
cd backend && npm run typecheck
cd mobile  && npm run typecheck
```

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ Architecture

<img src="docs/readme/architecture.svg" alt="Architecture diagram: mobile app and admin console call the Express backend, which uses MongoDB, file storage, Replicate, Claude and SMTP" width="100%">

| Part | Folder | Tech |
| :--- | :--- | :--- |
| Mobile app (iOS, Android, web) | `mobile/` | Expo 52, React Native, Expo Router, Zustand |
| API server + admin console | `backend/` | Node.js, Express, TypeScript, MongoDB (Mongoose), zod |
| AI | hosted APIs | Replicate (image generation, virtual try-on), Claude (stylist, photo analysis, design concepts) |

<details>
<summary><b>Project structure</b></summary>

```text
VALOIR ATELIER
├── mobile/                 Expo app (iOS · Android · web)
│   ├── app/                screens (Expo Router): tabs, auth, design, tryon, stylist, wardrobe, commerce…
│   └── src/                components · services (API, token storage) · stores (Zustand) · theme
├── backend/                Express API + admin console
│   ├── src/routes/         auth · uploads · design · tryon · stylist · wardrobe · orders · user · admin
│   ├── src/middleware/     JWT auth, admin guard, validation errors
│   ├── src/services/       job queue · ai/ (Claude, Replicate, preview) · pricing · storage · email
│   ├── public/admin/       admin console (static HTML + JS)
│   └── tests/              end-to-end API tests
├── docs/                   architecture, local dev, AI setup, production deployment
├── assets/                 brand and lookbook imagery
└── start-*.bat             Windows launchers
```

</details>

<details>
<summary><b>Security highlights</b></summary>

- **Passwords:** bcrypt (cost 12); login takes a constant-time path for unknown emails.
- **Sessions:** JWT carries a `tokenVersion`; password change/reset and "sign out everywhere" revoke old tokens.
- **Password reset:** random 6-digit code, stored hashed, 15-minute expiry, 5 attempts max, same response whether or not the email exists.
- **Isolation:** every query is scoped to the signed-in user; other users' designs, jobs and files return 404.
- **Uploads:** images only (type and magic bytes checked), 10 MB max, random 128-bit file names; AI requests only accept images the user uploaded.
- **Hardening:** Helmet with a strict Content-Security-Policy, CORS allowlist in production, rate limits (stricter on auth and AI), 1 MB JSON limit, no stack traces in production.
- **Safe start-up:** production refuses to run without `JWT_SECRET`, `MONGODB_URI` and SMTP.

</details>

<img src="docs/readme/divider.svg" width="100%" alt="">

## ✦ Configuration

All server settings live in `backend/.env`; see [`backend/.env.example`](backend/.env.example) for every option.

In production these are **required**, and the server refuses to start without them: `JWT_SECRET` (32+ characters), `MONGODB_URI`, and `SMTP_HOST` (plus credentials).

## ✦ Documentation

| Guide | What's inside |
| :--- | :--- |
| [Architecture](docs/ARCHITECTURE.md) | Data model, request flow, security, mobile app structure |
| [Local development](docs/LOCAL_DEVELOPMENT.md) | Running everything on your machine |
| [AI setup](docs/AI_MODEL_SETUP.md) | Keys, models and preview mode |
| [Production deployment](docs/PRODUCTION_DEPLOYMENT.md) | Going live safely |

> [!NOTE]
> `ai-service/` is an early Python prototype that is **not used** by the app. The backend calls the hosted AI APIs directly.

<br>

<div align="center">

<img src="docs/readme/divider.svg" width="60%" alt="">

<sub><b>VALOIR ATELIER</b> &nbsp;·&nbsp; Create your style. Wear your imagination.</sub>

</div>
