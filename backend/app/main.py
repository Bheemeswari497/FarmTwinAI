"""
FarmTwin AI — FastAPI application entrypoint.

Run locally:
    uvicorn app.main:app --reload

On first run this creates all tables (SQLite by default, or Postgres/Supabase
if DATABASE_URL is set in .env). See database/schema.sql for the equivalent
production DDL if you'd rather manage migrations by hand.
"""
import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.db.database import Base, engine, SessionLocal
from app.models import user, farm, soil_reading, notification, crop, marketplace, disease_prediction  # noqa: F401
from app.routers import auth, farms, dashboard, soil, weather, notifications, crops, marketplace as marketplace_router, analytics, reports, disease, admin
from app.services.crop_seed import seed_crops_if_empty
from app.crud.marketplace import repair_miscategorized_listings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("farmtwin")

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing database schema and initial data...")
    try:
        Base.metadata.create_all(bind=engine)
        with SessionLocal() as _db:
            seed_crops_if_empty(_db)
            repair_miscategorized_listings(_db)
        logger.info("Database initialization completed successfully.")
    except Exception as exc:
        logger.error(f"Database initialization encountered an error: {exc}")
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Digital Twin & Smart Farm Intelligence Platform API",
    version="0.1.0",
    lifespan=lifespan,
)

allowed_origins = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
}

for env_var in (settings.FRONTEND_ORIGIN, settings.FRONTEND_URL, settings.CORS_ORIGINS):
    if env_var:
        for origin in env_var.split(","):
            cleaned = origin.strip().rstrip("/")
            if cleaned:
                allowed_origins.add(cleaned)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(allowed_origins),
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)


UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(farms.router)
app.include_router(dashboard.router)
app.include_router(soil.router)
app.include_router(weather.router)
app.include_router(weather.farm_alias_router)
app.include_router(notifications.router)
app.include_router(crops.router)
app.include_router(marketplace_router.router)
app.include_router(analytics.router)
app.include_router(reports.router)
app.include_router(disease.router)
app.include_router(admin.router)


@app.get("/health", tags=["System"])
@app.get("/api/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": settings.APP_NAME}

