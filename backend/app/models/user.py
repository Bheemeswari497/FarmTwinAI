from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    # Nullable because Google Sign-In accounts have no local password.
    hashed_password = Column(String(255), nullable=True)
    google_id = Column(String(255), unique=True, index=True, nullable=True)
    auth_provider = Column(String(20), default="local")  # local | google
    phone = Column(String(30), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    role = Column(String(20), default="farmer")  # farmer | admin
    is_verified = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True)
    theme_preference = Column(String(10), default="dark")  # dark | light
    language = Column(String(10), default="en")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    farms = relationship("Farm", back_populates="owner", cascade="all, delete-orphan")
