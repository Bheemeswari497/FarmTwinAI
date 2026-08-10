"""
Application configuration.
Reads from environment variables (.env file) with sensible local defaults
so the project runs out of the box on SQLite, and on Postgres/Supabase
in production by simply setting DATABASE_URL.
"""
from pydantic_settings import BaseSettings
from pydantic import field_validator
from functools import lru_cache

DEFAULT_SQLITE_URL = "sqlite:///./farmtwin.db"


class Settings(BaseSettings):
    APP_NAME: str = "FarmTwin AI"
    DATABASE_URL: str = DEFAULT_SQLITE_URL
    SECRET_KEY: str = "dev-secret-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    FRONTEND_ORIGIN: str = "http://localhost:5173"
    FRONTEND_URL: str | None = None
    CORS_ORIGINS: str | None = None

    # Firebase configuration (optional)
    FIREBASE_PROJECT_ID: str | None = None
    FIREBASE_CLIENT_EMAIL: str | None = None
    FIREBASE_PRIVATE_KEY: str | None = None

    class Config:
        env_file = ".env"


    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def _default_to_sqlite_if_blank(cls, value):
        # A blank "DATABASE_URL=" line in .env (the common case when someone
        # hasn't set up Postgres yet) would otherwise override the class
        # default with an empty string and crash SQLAlchemy on startup.
        if value is None or str(value).strip() == "":
            return DEFAULT_SQLITE_URL
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()
