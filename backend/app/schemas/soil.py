from datetime import datetime
from typing import List
from pydantic import BaseModel, Field


class SoilAnalyzeRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=100, description="Relative nitrogen index (0-100)")
    phosphorus: float = Field(..., ge=0, le=100, description="Relative phosphorus index (0-100)")
    potassium: float = Field(..., ge=0, le=100, description="Relative potassium index (0-100)")
    ph: float = Field(..., ge=0, le=14)
    moisture: float = Field(..., ge=0, le=100, description="Soil moisture percentage")


class SoilReadingOut(BaseModel):
    id: int
    farm_id: int
    nitrogen: float
    phosphorus: float
    potassium: float
    ph: float
    moisture: float
    health_score: float
    quality_label: str
    recorded_at: datetime

    class Config:
        from_attributes = True


class SoilAnalysisResult(BaseModel):
    reading: SoilReadingOut
    fertilizer_recommendations: List[str]
    improvement_suggestions: List[str]
