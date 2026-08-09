from sqlalchemy import Column, Integer, String, Float, Text
from app.db.database import Base


class Crop(Base):
    """Read-mostly crop catalog used by the Crop Management module.
    Seeded at startup (see app.services.crop_seed); not tied to a specific
    farm — Farm.crop remains a free-text field so existing farms are
    unaffected."""
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(80), unique=True, nullable=False)
    category = Column(String(50), nullable=False)  # Cereal | Cash Crop | Vegetable | Fruit | Seed
    growth_duration_days = Column(Integer, nullable=False)
    ideal_soil_types = Column(String(200), nullable=False)   # comma-separated
    ideal_temp_min_c = Column(Float, nullable=False)
    ideal_temp_max_c = Column(Float, nullable=False)
    water_requirement_mm = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)
