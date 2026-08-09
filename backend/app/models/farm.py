from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    name = Column(String(150), nullable=False)
    location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    area_acres = Column(Float, nullable=False)
    soil_type = Column(String(50), nullable=False)
    crop = Column(String(80), nullable=False)
    irrigation_method = Column(String(50), nullable=False)
    sowing_date = Column(DateTime(timezone=True), nullable=True)

    crop_health_score = Column(Float, default=82.0)  # 0-100, drives dashboard widgets
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = relationship("User", back_populates="farms")
    soil_readings = relationship("SoilReading", back_populates="farm", cascade="all, delete-orphan", passive_deletes=True)
