from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class FarmBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    area_acres: float = Field(..., gt=0)
    soil_type: str
    crop: str
    irrigation_method: str
    sowing_date: Optional[datetime] = None


class FarmCreate(FarmBase):
    pass


class FarmUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    area_acres: Optional[float] = None
    soil_type: Optional[str] = None
    crop: Optional[str] = None
    irrigation_method: Optional[str] = None
    sowing_date: Optional[datetime] = None


class FarmOut(FarmBase):
    id: int
    owner_id: int
    crop_health_score: float
    created_at: datetime

    class Config:
        from_attributes = True
