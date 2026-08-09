"""
Soil Health module: submit a soil test for a farm, get back a health score,
category, and fertilizer/improvement recommendations. Also low-score
readings raise a notification, same as the spec's "Low Soil Quality" alert.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud.farm import get_farm
from app.crud import soil as soil_crud
from app.crud import notification as notification_crud
from app.schemas.soil import SoilAnalyzeRequest, SoilAnalysisResult, SoilReadingOut
from app.services.soil_engine import analyze_soil

router = APIRouter(prefix="/api/farms/{farm_id}/soil", tags=["Soil Health"])

LOW_SOIL_SCORE_THRESHOLD = 50.0


@router.post("/analyze", response_model=SoilAnalysisResult)
def analyze(farm_id: int, payload: SoilAnalyzeRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")

    result = analyze_soil(payload.nitrogen, payload.phosphorus, payload.potassium, payload.ph, payload.moisture)

    reading = soil_crud.create_soil_reading(
        db, farm_id=farm.id,
        nitrogen=payload.nitrogen, phosphorus=payload.phosphorus, potassium=payload.potassium,
        ph=payload.ph, moisture=payload.moisture,
        health_score=result.health_score, quality_label=result.quality_label,
    )

    if result.health_score < LOW_SOIL_SCORE_THRESHOLD:
        notification_crud.create_notification(
            db, user_id=current_user.id, farm_id=farm.id, type_="low_soil_quality",
            message=f"Low soil quality detected on {farm.name}: score {result.health_score} ({result.quality_label}).",
        )

    return SoilAnalysisResult(
        reading=SoilReadingOut.model_validate(reading),
        fertilizer_recommendations=result.fertilizer_recommendations,
        improvement_suggestions=result.improvement_suggestions,
    )


@router.get("/history", response_model=list[SoilReadingOut])
def history(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    return soil_crud.list_soil_readings(db, farm_id)


@router.get("/latest", response_model=SoilReadingOut | None)
def latest(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    return soil_crud.latest_soil_reading(db, farm_id)
