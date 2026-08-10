"""
SQLAlchemy engine/session setup.
Works with SQLite locally (zero config) and Postgres/Supabase in production
purely by changing DATABASE_URL in .env.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.core.config import get_settings

settings = get_settings()


def _normalize_database_url(url: str) -> str:
    """
    Accepts the connection string exactly as Supabase/most Postgres hosts
    give it to you (e.g. "postgresql://user:pass@host:5432/db") and
    rewrites it to explicitly use the psycopg3 driver
    ("postgresql+psycopg://...") that this project installs. Without this,
    SQLAlchemy defaults to the psycopg2 driver, which isn't installed here.
    """
    if url.startswith("postgres://"):
        # Some providers (Heroku-style) use the old "postgres://" scheme.
        url = "postgresql://" + url[len("postgres://"):]
    if url.startswith("postgresql+psycopg2://"):
        url = "postgresql+psycopg://" + url[len("postgresql+psycopg2://"):]
    elif url.startswith("postgres+psycopg2://"):
        url = "postgresql+psycopg://" + url[len("postgres+psycopg2://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


DATABASE_URL = _normalize_database_url(settings.DATABASE_URL)
IS_SQLITE = DATABASE_URL.startswith("sqlite")

connect_args = {"check_same_thread": False} if IS_SQLITE else {}
engine_kwargs = {"connect_args": connect_args}

if not IS_SQLITE:
    # Sensible defaults for hosted Postgres (Supabase, Render, etc.), which
    # can drop idle connections; pool_pre_ping avoids "server closed the
    # connection unexpectedly" errors on the first query after idle time.
    engine_kwargs.update(pool_pre_ping=True, pool_recycle=300)

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
