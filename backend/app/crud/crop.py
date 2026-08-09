from sqlalchemy.orm import Session
from app.models.crop import Crop


def list_crops(db: Session, category: str | None = None, search: str | None = None):
    q = db.query(Crop)
    if category:
        q = q.filter(Crop.category == category)
    if search:
        q = q.filter(Crop.name.ilike(f"%{search}%"))
    return q.order_by(Crop.name).all()


def get_crop(db: Session, crop_id: int):
    return db.query(Crop).filter(Crop.id == crop_id).first()
