from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud.farm import get_farm
from app.crud.soil import list_soil_readings
from app.crud.notification import list_notifications
from app.services.report_engine import build_farm_report, build_soil_report

router = APIRouter(prefix="/api/reports", tags=["Reports"])


def _pdf_response(pdf_bytes: bytes, filename: str) -> Response:
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/farm/{farm_id}")
def farm_report(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    soil_readings = list_soil_readings(db, farm_id)
    notes = [n for n in list_notifications(db, current_user.id) if n.farm_id == farm_id]
    pdf_bytes = build_farm_report(farm, soil_readings, notes)
    return _pdf_response(pdf_bytes, f"{farm.name.replace(' ', '_')}_farm_report.pdf")


@router.get("/soil/{farm_id}")
def soil_report(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    soil_readings = list_soil_readings(db, farm_id)
    pdf_bytes = build_soil_report(farm, soil_readings)
    return _pdf_response(pdf_bytes, f"{farm.name.replace(' ', '_')}_soil_report.pdf")
