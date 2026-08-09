from sqlalchemy.orm import Session
from app.models.farm import Farm
from app.schemas.farm import FarmCreate, FarmUpdate


def list_farms(db: Session, owner_id: int):
    return db.query(Farm).filter(Farm.owner_id == owner_id).order_by(Farm.created_at.desc()).all()


def get_farm(db: Session, farm_id: int, owner_id: int) -> Farm | None:
    return db.query(Farm).filter(Farm.id == farm_id, Farm.owner_id == owner_id).first()


def create_farm(db: Session, payload: FarmCreate, owner_id: int) -> Farm:
    farm = Farm(**payload.model_dump(), owner_id=owner_id)
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


def update_farm(db: Session, farm: Farm, payload: FarmUpdate) -> Farm:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(farm, field, value)
    db.commit()
    db.refresh(farm)
    return farm


def delete_farm(db: Session, farm: Farm) -> None:
    db.delete(farm)
    db.commit()
