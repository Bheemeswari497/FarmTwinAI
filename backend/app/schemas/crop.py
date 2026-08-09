from typing import Optional
from pydantic import BaseModel


class CropOut(BaseModel):
    id: int
    name: str
    category: str
    growth_duration_days: int
    ideal_soil_types: str
    ideal_temp_min_c: float
    ideal_temp_max_c: float
    water_requirement_mm: int
    description: Optional[str] = None

    class Config:
        from_attributes = True
