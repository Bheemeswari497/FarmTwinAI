"""
Admin Management Router.
All endpoints strictly enforce `current_admin: User = Depends(get_current_admin)`.
Non-admin (farmer) requests return HTTP 403 Forbidden.
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel

from app.db.database import get_db
from app.core.deps import get_current_admin
from app.models.user import User
from app.models.farm import Farm
from app.models.crop import Crop
from app.models.marketplace import MarketplaceListing
from app.models.disease_prediction import DiseasePrediction
from app.crud import crop as crop_crud
from app.crud import marketplace as marketplace_crud
from app.schemas.user import UserOut
from app.schemas.crop import CropOut
from app.schemas.marketplace import ListingOut, ListingCreate

router = APIRouter(prefix="/api/admin", tags=["Admin Management"])


# --- Admin Dashboard Stats ---
@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    total_users = db.query(User).count()
    total_farmers = db.query(User).filter(User.role == "farmer").count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_farms = db.query(Farm).count()
    total_crops = db.query(Crop).count()
    total_predictions = db.query(DiseasePrediction).count()
    total_marketplace = db.query(MarketplaceListing).count()

    recent_users = [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in db.query(User).order_by(User.created_at.desc()).limit(5).all()
    ]

    recent_predictions = [
        {
            "id": p.id,
            "user_id": p.user_id,
            "disease_name": p.disease_name,
            "confidence": p.confidence,
            "severity": p.severity,
            "created_at": p.created_at.isoformat() if p.created_at else None,
        }
        for p in db.query(DiseasePrediction).order_by(DiseasePrediction.created_at.desc()).limit(5).all()
    ]

    recent_marketplace = [
        {
            "id": m.id,
            "title": m.title,
            "category": m.category,
            "price": m.price,
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in db.query(MarketplaceListing).order_by(MarketplaceListing.created_at.desc()).limit(5).all()
    ]

    return {
        "total_users": total_users,
        "total_farmers": total_farmers,
        "total_admins": total_admins,
        "total_farms": total_farms,
        "total_crops": total_crops,
        "total_predictions": total_predictions,
        "total_marketplace": total_marketplace,
        "recent_users": recent_users,
        "recent_predictions": recent_predictions,
        "recent_marketplace": recent_marketplace,
    }


# --- User Management ---
@router.get("/users", response_model=list[UserOut])
def list_admin_users(
    role: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    if search:
        search_pattern = f"%{search}%"
        q = q.filter((User.full_name.ilike(search_pattern)) | (User.email.ilike(search_pattern)))
    return q.order_by(User.created_at.desc()).all()


class RoleUpdatePayload(BaseModel):
    role: str

class StatusUpdatePayload(BaseModel):
    is_active: bool


@router.put("/users/{user_id}/role", response_model=UserOut)
def update_user_role(
    user_id: int,
    payload: RoleUpdatePayload,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    if payload.role not in ("farmer", "admin"):
        raise HTTPException(status_code=400, detail="Invalid role. Must be 'farmer' or 'admin'.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user.role = payload.role
    db.commit()
    db.refresh(user)
    return user


@router.put("/users/{user_id}/status", response_model=UserOut)
def update_user_status(
    user_id: int,
    payload: StatusUpdatePayload,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user.is_active = payload.is_active
    db.commit()
    db.refresh(user)
    return user


# --- Admin Crop Management ---
class CropCreatePayload(BaseModel):
    name: str
    category: str
    growth_duration_days: int
    ideal_soil_types: str
    ideal_temp_min_c: float
    ideal_temp_max_c: float
    water_requirement_mm: int
    description: Optional[str] = None


@router.post("/crops", response_model=CropOut, status_code=status.HTTP_201_CREATED)
def create_crop(
    payload: CropCreatePayload,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    existing = db.query(Crop).filter(Crop.name.ilike(payload.name)).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Crop with name '{payload.name}' already exists.")
    crop = Crop(**payload.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop


@router.put("/crops/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    payload: CropCreatePayload,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found.")
    for field, val in payload.model_dump().items():
        setattr(crop, field, val)
    db.commit()
    db.refresh(crop)
    return crop


@router.delete("/crops/{crop_id}")
def delete_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found.")
    db.delete(crop)
    db.commit()
    return {"message": "Crop deleted successfully."}


# --- Admin Marketplace Management ---
@router.post("/marketplace", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
def admin_create_listing(
    payload: ListingCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    return marketplace_crud.create_listing(db, payload, seller_id=current_admin.id)


@router.put("/marketplace/{listing_id}", response_model=ListingOut)
def admin_update_listing(
    listing_id: int,
    payload: ListingCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    listing = marketplace_crud.get_listing(db, listing_id)
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    return marketplace_crud.update_listing(db, listing, payload)


@router.delete("/marketplace/{listing_id}")
def admin_delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    listing = marketplace_crud.get_listing(db, listing_id)
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found.")
    marketplace_crud.delete_listing(db, listing)
    return {"message": "Listing deleted successfully."}


# --- Admin Disease Predictions ---
@router.get("/predictions")
def list_admin_predictions(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    predictions = db.query(DiseasePrediction).order_by(DiseasePrediction.created_at.desc()).all()
    results = []
    for p in predictions:
        user = db.query(User).filter(User.id == p.user_id).first()
        results.append({
            "id": p.id,
            "user_id": p.user_id,
            "user_name": user.full_name if user else "Unknown",
            "user_email": user.email if user else "Unknown",
            "disease_name": p.disease_name,
            "confidence": p.confidence,
            "severity": p.severity,
            "image_path": p.image_path,
            "created_at": p.created_at.isoformat() if p.created_at else None,
        })
    return results
