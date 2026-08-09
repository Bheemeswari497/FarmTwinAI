# FarmTwin AI — Digital Twin & Smart Farm Intelligence Platform

**FarmTwin AI** — digital twin smart farming platform featuring real-time IoT monitoring, weather intelligence, AI disease detection, crop management, marketplace, and admin controls.

## What's included in this repository

- **Auth**: Email/password registration, login, forgot/reset password, profile update, and Firebase Phone OTP authentication.
- **Dashboard**: Live stats, crop health, yield projections, revenue, water usage, and farm notifications.
- **Farms**: Full CRUD farm management with geolocation support.
- **Weather Intelligence**: Real-time Open-Meteo weather geocoding, 24h hourly forecast, 7-day daily forecast, and rule-based agricultural advisory.
- **AI Disease Detection**: Plant disease scanner interface, diagnostic engine, treatment recommendations, and prediction history database audit.
- **Crop Management**: Expanded master catalog of 75 agricultural crops (Cereals, Pulses, Vegetables, Fruits, Cash Crops) with search & category filters. (Paddy/Rice is categorized as Cereal).
- **Marketplace**: Product listings, seller contact details, category management (Paddy/Rice mapped to Cereal).
- **Analytics & Reports**: Analytics charts, soil quality distribution, and downloadable PDF reports (reportlab).
- **Admin Panel**: Role-based access control (`farmer` vs `admin`), user management, crop catalog administration, marketplace listing control, and disease prediction audit logs.

---

## Project structure

```
farmtwin-ai/
├── backend/                 FastAPI app
│   ├── app/
│   │   ├── core/             config, security (JWT + bcrypt), auth deps
│   │   ├── db/                SQLAlchemy engine/session
│   │   ├── models/            User, Farm, SoilReading, Notification, Crop, MarketplaceListing, DiseasePrediction
│   │   ├── schemas/           Pydantic request/response models
│   │   ├── crud/               DB access functions
│   │   ├── services/           soil scoring engine, weather client, crop seed, PDF report engine, disease model
│   │   ├── routers/           auth, farms, dashboard, soil, weather, notifications,
│   │   │                       crops, marketplace, analytics, reports, disease, admin
│   │   └── main.py            app entrypoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/                 React + Vite + Tailwind app
│   └── src/
│       ├── api/               axios client + service functions (one per module)
│       ├── context/            AuthContext, ThemeContext, ToastContext
│       ├── components/        Sidebar, MobileSidebar, Topbar, GlassCard, NotificationBell,
│       │                       WeatherPanel, SoilHealthPanel, modals, layouts, AdminProtectedRoute
│       └── pages/              Login, Register, Dashboard, Farms, FarmDetail,
│                                Crops, Marketplace, Analytics, Reports, Profile, Weather, DiseaseDetection,
│                                admin/ (AdminDashboard, AdminUsers, AdminCrops, AdminMarketplace, AdminPredictions)
└── database/
    └── schema.sql             Postgres/Supabase DDL (reference)
```

## Running it locally

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

API docs (Swagger) available at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at `http://localhost:5173`.

