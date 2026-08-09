from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud import crop as crop_crud
from app.schemas.crop import CropOut

router = APIRouter(prefix="/api/crops", tags=["Crop Management"])


@router.get("", response_model=list[CropOut])
def list_crops(category: Optional[str] = None, search: Optional[str] = None,
                db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return crop_crud.list_crops(db, category, search)


@router.get("/{crop_id}", response_model=CropOut)
def get_crop(crop_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    crop = crop_crud.get_crop(db, crop_id)
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    return crop
