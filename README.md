# FarmTwin AI — Digital Twin & Smart Farm Intelligence Platform

**Phase 2 complete** — authentication, farm management, soil health, weather,
notifications, crop catalog, marketplace, analytics, and PDF reports are all
built, wired end-to-end, and tested. Phase 3 (AI disease detection, yield
prediction, ML-based recommendations) and Phase 4 (admin panel, final
polish, deployment hardening) are next.

## What's actually working right now

- **Auth**: register, login, forgot/reset password, change password, profile
  update — real JWT auth against a real database (not mocked).
- **Dashboard**: live stats and charts computed from the farms you actually
  create (crop health, yield projection, revenue, water usage, disease
  distribution, notifications).
- **Farms**: full create / read / update / delete, scoped per user, with
  optional coordinates to enable Weather.
- **Digital Twin page** per farm: real soil health testing (NPK/pH/moisture
  → score + fertilizer recommendations), live 7-day weather forecast via
  Open-Meteo, crop info, and clearly-labeled placeholders for what's still
  coming (disease history, AI insights).
- **Notifications**: persisted, real-time-ish bell in the top bar — created
  automatically on farm creation and low soil quality, mark-as-read /
  mark-all-read.
- **Crop Management**: seeded reference catalog (growth duration, ideal
  soil/temperature/water) with search and category filters.
- **Marketplace**: browse/search listings by category, publish/edit/delete
  your own, contact sellers directly by email/phone.
- **Analytics**: crop distribution, soil quality distribution, yield/revenue
  trend charts, marketplace activity — all computed from real data.
- **Reports**: downloadable PDF Farm Report and Soil Report per farm
  (generated with reportlab, not a static template).
- **UI**: glassmorphism cards, dark/light mode, responsive layout, animated
  charts (Recharts), motion (Framer Motion).

## What's not built yet (Phase 3 / Phase 4)

AI disease detection, soil health *prediction* (vs. the rule-based scoring
already live), yield prediction, smart irrigation scheduling, farm risk
prediction, admin panel, global search, and production deployment
hardening. The database schema (`database/schema.sql`) already reserves
tables for disease detection and marketplace so they can be extended
without breaking anything already shipped.

---

## Project structure

```
farmtwin-ai/
├── backend/                 FastAPI app
│   ├── app/
│   │   ├── core/             config, security (JWT + bcrypt), auth deps
│   │   ├── db/                SQLAlchemy engine/session
│   │   ├── models/            User, Farm, SoilReading, Notification, Crop, MarketplaceListing
│   │   ├── schemas/           Pydantic request/response models
│   │   ├── crud/               DB access functions
│   │   ├── services/           soil scoring engine, weather client, crop seed, PDF report engine
│   │   ├── routers/           auth, farms, dashboard, soil, weather, notifications,
│   │   │                       crops, marketplace, analytics, reports
│   │   └── main.py            app entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/                 React + Vite + Tailwind app
│   └── src/
│       ├── api/               axios client + service functions (one per module)
│       ├── context/            AuthContext, ThemeContext
│       ├── components/        Sidebar, Topbar, GlassCard, NotificationBell,
│       │                       WeatherPanel, SoilHealthPanel, modals, layouts
│       └── pages/              Login, Register, Dashboard, Farms, FarmDetail,
│                                Crops, Marketplace, Analytics, Reports, Profile
└── database/
    └── schema.sql             Postgres/Supabase DDL (reference)
```

## Running it locally

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate   # optional but recommended
pip install -r requirements.txt
cp .env.example .env                               # SQLite works out of the box
uvicorn app.main:app --reload
```

API docs (Swagger) will be at `http://localhost:8000/docs`.

By default it uses a local SQLite file (`farmtwin.db`) — zero setup needed.
To use Postgres/Supabase instead, set `DATABASE_URL` in `.env` to your
connection string; tables are created automatically on first run.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`. It expects the backend at
`http://localhost:8000` by default — override with a `VITE_API_URL` env var
if needed (e.g. in a `.env.local` file: `VITE_API_URL=https://your-api.com`).

### Google Sign-In (Firebase Setup Instructions)

Email/password authentication works out of the box. Google Sign-In requires connecting your Firebase project:

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (or select an existing one).
2. **Enable Google Authentication**:
   - Navigate to **Build → Authentication → Sign-in method**.
   - Click **Add new provider**, choose **Google**, enable it, and save.
3. **Register a Web App**:
   - Go to **Project Settings** (gear icon) → **General** tab.
   - Under **Your apps**, click the **Web** (`</>`) icon to register a web app.
4. **Configure Frontend Environment Variables**:
   - Copy the values from the Firebase Web App SDK configuration snippet.
   - Open `frontend/.env` (or copy from `frontend/.env.example`) and fill in:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`
     - `VITE_FIREBASE_MEASUREMENT_ID` (optional)
5. **Configure Backend Environment Variable**:
   - Copy the **Project ID** from **Project Settings → General**.
   - Open `backend/.env` (or copy from `backend/.env.example`) and paste it as:
     - `GOOGLE_CLIENT_ID=<your-firebase-project-id>`
6. **Restart Servers**:
   - Restart both frontend (`npm run dev`) and backend (`uvicorn app.main:app --reload`).

If any environment variable is unconfigured, the application will provide a clear error message specifying the exact missing credentials.


## Deployment

- **Frontend → Vercel**: import the `frontend/` folder as the project root,
  build command `npm run build`, output directory `dist`. Set `VITE_API_URL`
  in Vercel's environment variables to your deployed backend URL.
- **Backend → Render**: create a Web Service pointing at `backend/`, build
  command `pip install -r requirements.txt`, start command
  `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set `DATABASE_URL`
  (Supabase connection string), `SECRET_KEY`, and `FRONTEND_ORIGIN`
  (your Vercel URL) as environment variables.
- **Database → Supabase**: create a project, then either let SQLAlchemy's
  `create_all()` build the tables on first boot, or run
  `database/schema.sql` yourself in the Supabase SQL editor.

## API reference (current)

| Method | Path                          | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account, returns JWT |
| POST | `/api/auth/login` | – | Log in, returns JWT |
| POST | `/api/auth/google` | – | Exchange a Firebase Google ID token for a JWT (creates the user on first sign-in) |
| POST | `/api/auth/forgot-password` | – | Request reset token |
| POST | `/api/auth/reset-password` | – | Reset password with token |
| GET | `/api/auth/me` | ✅ | Current user profile |
| PUT | `/api/auth/me` | ✅ | Update profile |
| POST | `/api/auth/change-password` | ✅ | Change password |
| GET | `/api/farms` | ✅ | List my farms |
| POST | `/api/farms` | ✅ | Create a farm |
| GET | `/api/farms/{id}` | ✅ | Get one farm |
| PUT | `/api/farms/{id}` | ✅ | Update a farm |
| DELETE | `/api/farms/{id}` | ✅ | Delete a farm |
| GET | `/api/dashboard/summary` | ✅ | Aggregated dashboard data |
| POST | `/api/farms/{farm_id}/soil/analyze` | ✅ | Submit a soil test, get score + recommendations |
| GET | `/api/farms/{farm_id}/soil/history` | ✅ | Soil test history for a farm |
| GET | `/api/farms/{farm_id}/soil/latest` | ✅ | Most recent soil test |
| GET | `/api/farms/{farm_id}/weather` | ✅ | Current + 7-day forecast (needs farm coordinates) |
| GET | `/api/notifications` | ✅ | List notifications |
| GET | `/api/notifications/unread-count` | ✅ | Unread count |
| POST | `/api/notifications/{id}/read` | ✅ | Mark one as read |
| POST | `/api/notifications/read-all` | ✅ | Mark all as read |
| GET | `/api/crops` | ✅ | Crop catalog (filter by `category`/`search`) |
| GET | `/api/crops/{id}` | ✅ | Single crop detail |
| GET | `/api/marketplace/listings` | ✅ | Browse listings (filter by `category`/`search`) |
| GET | `/api/marketplace/my-listings` | ✅ | Your own listings |
| POST | `/api/marketplace/listings` | ✅ | Create a listing |
| PUT | `/api/marketplace/listings/{id}` | ✅ | Update your listing |
| DELETE | `/api/marketplace/listings/{id}` | ✅ | Delete your listing |
| GET | `/api/analytics/summary` | ✅ | Crop/soil distribution, trends, marketplace stats |
| GET | `/api/reports/farm/{farm_id}` | ✅ | Download Farm Report PDF |
| GET | `/api/reports/soil/{farm_id}` | ✅ | Download Soil Report PDF |

Full interactive docs at `/docs` once the backend is running.

## Notes on things that are intentionally simplified for now

- **Email**: no SMTP provider is wired up. The forgot-password endpoint
  returns the reset token directly in the response (marked `dev_reset_token`)
  so you can test the full flow without configuring email. Swap this for a
  real provider (Resend, SendGrid, SES) before going to production.
- **Email verification**: accounts are created without a verification gate;
  the `is_verified` field exists on the user model for when you add it.
- **Weather** requires outbound internet access to Open-Meteo (works on any
  normal host/deploy target) and requires the farm to have latitude/longitude
  set — otherwise the API returns a clear 422 instead of guessing.
- **Yield/revenue figures** on Analytics are projections from farm area and
  crop type, pending the real Yield Prediction model in Phase 3.
- **Schema change for Google Sign-In**: the `users` table gained `google_id`
  and `auth_provider` columns and `hashed_password` became nullable. SQLite
  won't auto-migrate an existing `farmtwin.db` — delete it (or migrate by
  hand) after pulling this update so the new columns get created.

## Roadmap

**Phase 3 (next):** AI Crop Disease Detection, Soil Health Prediction (ML,
on top of today's rule-based scoring), Yield Prediction, AI Recommendation
Engine, lightweight trained models with real inference.

**Phase 4 (final):** Admin Panel, responsive/UI polish, role-based access,
testing, performance optimization, deployment configuration, final
documentation.
