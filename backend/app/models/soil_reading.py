from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.db.database import Base


class SoilReading(Base):
    """A single soil test submitted for a farm. Health score and category
    are computed at creation time by app.services.soil_engine so the same
    logic can be reused (and unit tested) outside the request handler."""
    __tablename__ = "soil_readings"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id", ondelete="CASCADE"), nullable=False)

    nitrogen = Column(Float, nullable=False)
    phosphorus = Column(Float, nullable=False)
    potassium = Column(Float, nullable=False)
    ph = Column(Float, nullable=False)
    moisture = Column(Float, nullable=False)

    health_score = Column(Float, nullable=False)
    quality_label = Column(String(20), nullable=False)  # Poor | Fair | Good | Excellent
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    farm = relationship("Farm", back_populates="soil_readings")
