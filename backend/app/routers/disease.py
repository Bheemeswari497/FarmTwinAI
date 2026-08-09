"""
AI Crop Disease Detection: upload an image, get a structured prediction
back, with every prediction persisted to disease_predictions. See
app/services/disease_model.py for how the mock model works and how to
swap in a real trained model later without touching this file's API
contract.
"""
import os
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud.farm import get_farm
from app.crud import disease as disease_crud
from app.crud import notification as notification_crud
from app.schemas.disease import DiseasePredictionOut
from app.services.disease_model import predict_disease

router = APIRouter(prefix="/api/disease", tags=["Disease Detection"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 8 * 1024 * 1024  # 8 MB


@router.post("/predict", response_model=DiseasePredictionOut, status_code=status.HTTP_201_CREATED)
async def predict(
    image: UploadFile = File(...),
    farm_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if image.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported image type '{image.content_type}'. Please upload a JPEG, PNG, or WebP image.",
        )

    image_bytes = await image.read()
    if len(image_bytes) == 0:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=422, detail="Image is too large. Maximum size is 8MB.")

    if farm_id is not None:
        farm = get_farm(db, farm_id, current_user.id)
        if not farm:
            raise HTTPException(status_code=404, detail="Farm not found")

    ext = os.path.splitext(image.filename or "")[1].lower() or ".jpg"
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"
    unique_name = f"{uuid.uuid4().hex}{ext}"
    disk_path = os.path.join(UPLOAD_DIR, unique_name)
    with open(disk_path, "wb") as f:
        f.write(image_bytes)

    result = predict_disease(image_bytes)

    prediction = disease_crud.create_prediction(
        db, user_id=current_user.id, farm_id=farm_id,
        image_path=f"/uploads/{unique_name}", result=result,
    )

    if result.severity in ("High", "Critical"):
        notification_crud.create_notification(
            db, user_id=current_user.id, farm_id=farm_id, type_="disease_detected",
            message=f"{result.severity} severity disease detected: {result.disease_name} ({result.confidence}% confidence).",
        )

    return prediction


@router.get("/history", response_model=list[DiseasePredictionOut])
def history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return disease_crud.list_predictions(db, current_user.id)


@router.delete("/history/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history_item(prediction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    prediction = disease_crud.get_prediction(db, prediction_id, current_user.id)
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
    image_disk_path = os.path.join(UPLOAD_DIR, os.path.basename(prediction.image_path))
    disease_crud.delete_prediction(db, prediction)
    if os.path.exists(image_disk_path):
        try:
            os.remove(image_disk_path)
        except OSError:
            pass
    return None
