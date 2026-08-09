from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class DiseasePrediction(Base):
    __tablename__ = "disease_predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    farm_id = Column(Integer, ForeignKey("farms.id", ondelete="SET NULL"), nullable=True)

    image_path = Column(String(500), nullable=False)   # served via /uploads/...
    disease_name = Column(String(150), nullable=False)
    confidence = Column(Float, nullable=False)          # 0-100
    severity = Column(String(20), nullable=False)       # Low | Moderate | High | Critical
    cause = Column(Text, nullable=True)
    symptoms = Column(Text, nullable=True)
    organic_treatment = Column(Text, nullable=True)
    chemical_treatment = Column(Text, nullable=True)
    fertilizer_recommendation = Column(Text, nullable=True)
    preventive_measures = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    farm = relationship("Farm")
