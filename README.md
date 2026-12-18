# PawPoint

Pet healthcare web app: digital vaccination certificates with QR verification, nearby open vet clinics on a map, an AI first-aid chatbot, reminders, and an admin panel with a verification workflow.

**Stack:** Next.js (App Router, JavaScript only) · MongoDB + Mongoose · Tailwind CSS v4 · JWT sessions (jose + bcryptjs) · Cloudinary uploads · Leaflet + OpenStreetMap · OpenAI-compatible chat API.

## 1. Setup

```bash
npm install
cp .env.example .env.local     # then fill in the values (see below)
npm run seed                   # sample owners, pets, vaccination records, clinics, chat logs
npm run dev                    # http://localhost:3000
```

`npm run seed -- --reset` wipes every PawPoint collection first. The seed is otherwise safe to re-run.

### Environment variables

| Variable | Required | Where to get it |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB Atlas → Connect → Drivers, or `mongodb://127.0.0.1:27017/pawpoint` locally |
| `JWT_SECRET` | yes | any 32+ char random string: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `OPENAI_API_KEY` | for the chatbot | https://platform.openai.com/api-keys (or any OpenAI-compatible provider; also set `OPENAI_BASE_URL` / `OPENAI_MODEL`) |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | for uploads | Cloudinary dashboard → API Keys |
| `NEXT_PUBLIC_APP_URL` | recommended | your public URL — baked into QR codes |
| `CLINIC_TIMEZONE` | optional | IANA zone for open/closed (default `Asia/Karachi`) |
| `GOOGLE_MAPS_API_KEY` | later | not used yet — see "Maps" |

Without `OPENAI_API_KEY` the chat still works for the safety-critical cases (emergency/toxin keywords get a built-in emergency/moderate response and clinic card); everything else answers "assistant unavailable". Without Cloudinary keys, uploads return a clear 503 and the forms still work without photos.

### Seeded accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@pawpoint.test` | `ChangeMe123!` (override with `ADMIN_EMAIL` / `ADMIN_PASSWORD`) |
| Owner (Bruno's dashboard) | `demo@pawpoint.test` | `demo12345` |

Change the admin password before deploying anywhere public. Admins can only be created by the seed script or directly in the database — public signup always creates `owner` accounts.

### Photos

The original design referenced its photos as `/_blob/<hash>` URLs. All of them now go through `lib/images.js`; put your files in `public/images/` using these names (the original hash is noted in that file):

`dog.jpg`, `kitten.jpg`, `vet-cat.jpg`, `dog-vet.jpg`, `rabbit.png`, `macaw.png`, `dalmatian.png`

Until a file exists the image hides itself and a sand/pastel placeholder shows.

## 2. Structure

```
app/                 pages + route handlers (App Router)
  page.js            Home            /services, /login, /signup, /profile/new, /dashboard, /chat
  clinics/           public clinic map + clinic registration
  verify/[petId]/    public QR-verification page (verified records only)
  admin/             gated by requireAdmin() in app/admin/layout.js
  api/               auth, pets, vaccinations, clinics, admin/review, upload, chat, waitlist
  styles/            per-page CSS, ported verbatim from the design and scoped (.pg-home, .pg-admin, ...)
components/          shared UI, forms, admin shell, chat, map
models/              Mongoose: User, Pet, VaccinationRecord, Clinic, Reminder, ChatLog (+ Waitlist)
lib/                 db, auth, triage (chat safety), clinics (open/closed), reminders, geo, ...
scripts/seed.js
```

## 3. How the main pieces work

- **Auth** — bcrypt-hashed passwords, HS256 JWT in an httpOnly cookie. Role is re-read from the database on every admin page/API call, so demoting an admin takes effect immediately.
- **Verification workflow** — new clinics and vaccination records start `pending`. Only `verified` clinics appear on the map / in chatbot results; only `verified` vaccinations appear on the public QR page. Admin approves/rejects (rejection requires a reason) from `/admin/verification`.
- **QR certificates** — each pet's dashboard shows a QR that points to `/verify/<petId>`.
- **Reminders** — computed from `nextDueDate` of non-rejected records plus a yearly checkup, synced into the `Reminder` collection when the dashboard loads. *Nothing sends email/push yet* — the `sent` flag is there for when you add a cron/worker.
- **Clinics open/closed** — from each clinic's weekly `hours` in `CLINIC_TIMEZONE`.
- **Chatbot** — `/api/chat` sends the conversation to the LLM with the required system prompt and expects `{ reply, severity, needsClinic }` (the route additionally returns `clinic` and `chatLogId`). `lib/triage.js` enforces the safety rules server-side regardless of what the model says: emergency patterns (breathing trouble, poisoning, heavy bleeding, seizures, collapse, bloated abdomen…) are forced to *emergency*; chocolate/grapes/etc. to at least *moderate*; negations like "no difficulty breathing" are respected. Every conversation is saved to `ChatLog`.
- **Maps** — Leaflet + OpenStreetMap, no key. To switch to Google Maps, replace `components/ClinicMap.js` only (it receives `clinics`, `selectedId`, `onSelect`, `me`).

## 4. Production notes

- Set `NEXT_PUBLIC_APP_URL` and a strong `JWT_SECRET`; serve over HTTPS (cookies are `secure` in production).
- There is no rate limiting on login/signup/chat yet — add it before a public launch (the chat endpoint costs money per call).
- The chatbot is a first-aid triage aid, not veterinary advice; have a vet/legal review of the prompt and disclaimers before launch.


## Roles, approvals and messaging

| Role | Signs up at | Lands on | Public after |
|---|---|---|---|
| `pet_owner` | `/signup` | `/dashboard` | immediately (approved on signup) |
| `vet` | `/signup?role=vet` | `/onboarding/vet` | an admin approves the clinic (licence + registration are required) |
| `shop` | `/signup?role=shop` | `/onboarding/shop` | an admin approves the shop (licence required) |
| `admin` | `npm run create-admin` | `/admin` | n/a |

- A pending vet/shop can log in and edit their profile, but is never returned by `/vets`, `/shops`, the home strips, the clinic map,
  `/api/*` or the messaging start route. Public queries filter on `verified: true` inside the database query itself.
- Approving a vet also mirrors the clinic onto the map (so the AI chatbot's "nearest open clinic" includes it); revoking removes it.
- Changing a licence/registration document on an approved profile sends it back to pending. Other edits keep it approved.
- Pets listed on **Find a Match** (`listedForMatch`) start `pending`; editing the listing sends it back to pending.
- Admin pages: `/admin/vets`, `/admin/shops`, `/admin/pets` (filter by pending/approved/rejected; each row expands to show details and documents).
- Messaging: `/messages` is the single inbox for everyone. A chat is about a `pet_match`, `vet` or `shop` (`contextType` + `contextRef`).
  Email addresses and phone numbers are never returned by the messaging APIs; only first names and the profile / pet name.
- Existing databases: run `npm run migrate-roles` once (renames `owner` to `pet_owner` and marks existing accounts approved).
