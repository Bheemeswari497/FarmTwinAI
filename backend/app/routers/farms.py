"""
Farm management CRUD endpoints, scoped to the authenticated user.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.farm import FarmCreate, FarmUpdate, FarmOut
from app.crud import farm as farm_crud
from app.crud import notification as notification_crud

router = APIRouter(prefix="/api/farms", tags=["Farms"])


@router.get("", response_model=list[FarmOut])
def list_my_farms(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return farm_crud.list_farms(db, current_user.id)


@router.post("", response_model=FarmOut, status_code=status.HTTP_201_CREATED)
def create_farm(payload: FarmCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = farm_crud.create_farm(db, payload, current_user.id)
    notification_crud.create_notification(
        db, user_id=current_user.id, farm_id=farm.id, type_="farm_created",
        message=f"New farm added: {farm.name}.",
    )
    return farm


@router.get("/{farm_id}", response_model=FarmOut)
def get_farm(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = farm_crud.get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.put("/{farm_id}", response_model=FarmOut)
def update_farm(farm_id: int, payload: FarmUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = farm_crud.get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm_crud.update_farm(db, farm, payload)


@router.delete("/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(farm_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    farm = farm_crud.get_farm(db, farm_id, current_user.id)
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    farm_crud.delete_farm(db, farm)
    return None
