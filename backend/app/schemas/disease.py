from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class DiseasePredictionOut(BaseModel):
    id: int
    farm_id: Optional[int] = None
    image_path: str
    disease_name: str
    confidence: float
    severity: str
    cause: Optional[str] = None
    symptoms: Optional[str] = None
    organic_treatment: Optional[str] = None
    chemical_treatment: Optional[str] = None
    fertilizer_recommendation: Optional[str] = None
    preventive_measures: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
