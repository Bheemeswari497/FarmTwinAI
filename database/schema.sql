-- FarmTwin AI — PostgreSQL schema (Supabase-compatible)
-- Mirrors the SQLAlchemy models in backend/app/models. Use this if you'd
-- rather provision the database by hand (e.g. via the Supabase SQL editor)
-- instead of letting SQLAlchemy's create_all() generate it on first run.

CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,
    full_name       VARCHAR(120) NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    phone           VARCHAR(30),
    avatar_url      VARCHAR(500),
    role            VARCHAR(20) NOT NULL DEFAULT 'farmer',   -- 'farmer' | 'admin'
    is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    theme_preference VARCHAR(10) NOT NULL DEFAULT 'dark',
    language        VARCHAR(10) NOT NULL DEFAULT 'en',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE TABLE IF NOT EXISTS farms (
    id                  SERIAL PRIMARY KEY,
    owner_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name                VARCHAR(150) NOT NULL,
    location            VARCHAR(255) NOT NULL,
    latitude            DOUBLE PRECISION,
    longitude           DOUBLE PRECISION,
    area_acres          DOUBLE PRECISION NOT NULL,
    soil_type           VARCHAR(50) NOT NULL,
    crop                VARCHAR(80) NOT NULL,
    irrigation_method   VARCHAR(50) NOT NULL,
    sowing_date         TIMESTAMPTZ,
    crop_health_score   DOUBLE PRECISION NOT NULL DEFAULT 82.0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_farms_owner ON farms (owner_id);

-- soil_readings and notifications are LIVE (Phase 2) — wired up to real
-- endpoints in app/routers/soil.py and app/routers/notifications.py.

CREATE TABLE IF NOT EXISTS soil_readings (
    id              SERIAL PRIMARY KEY,
    farm_id         INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
    nitrogen        DOUBLE PRECISION NOT NULL,
    phosphorus      DOUBLE PRECISION NOT NULL,
    potassium       DOUBLE PRECISION NOT NULL,
    ph              DOUBLE PRECISION NOT NULL,
    moisture        DOUBLE PRECISION NOT NULL,
    health_score    DOUBLE PRECISION NOT NULL,
    quality_label   VARCHAR(20) NOT NULL,   -- Poor | Fair | Good | Excellent
    recorded_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_soil_readings_farm ON soil_readings (farm_id);

CREATE TABLE IF NOT EXISTS notifications (
    id          SERIAL PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farm_id     INTEGER REFERENCES farms(id) ON DELETE SET NULL,
    type        VARCHAR(50) NOT NULL,   -- farm_created | low_soil_quality | low_crop_health | irrigation_needed | disease_detected | harvest_time | system
    message     TEXT NOT NULL,
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id);

-- Weather has no table of its own — it's fetched live from Open-Meteo using
-- the farm's stored latitude/longitude, not persisted.

-- ---------------------------------------------------------------------
-- Tables below are NOT yet wired up to the API (Phase 3+: Disease
-- Detection, Marketplace). Included so the schema can grow into the full
-- spec without renaming anything already in production.
-- ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS disease_detections (
    id          SERIAL PRIMARY KEY,
    farm_id     INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
    image_url   VARCHAR(500),
    disease_name VARCHAR(150),
    confidence  DOUBLE PRECISION,
    severity    VARCHAR(20),
    detected_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS marketplace_listings (
    id          SERIAL PRIMARY KEY,
    seller_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(150) NOT NULL,
    category    VARCHAR(50) NOT NULL,
    price       DOUBLE PRECISION NOT NULL,
    quantity    DOUBLE PRECISION,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
