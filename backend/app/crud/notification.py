from sqlalchemy.orm import Session
from app.models.notification import Notification


def create_notification(db: Session, user_id: int, type_: str, message: str, farm_id: int | None = None) -> Notification:
    note = Notification(user_id=user_id, farm_id=farm_id, type=type_, message=message)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


def list_notifications(db: Session, user_id: int, unread_only: bool = False):
    q = db.query(Notification).filter(Notification.user_id == user_id)
    if unread_only:
        q = q.filter(Notification.is_read.is_(False))
    return q.order_by(Notification.created_at.desc()).limit(50).all()


def mark_read(db: Session, user_id: int, notification_id: int) -> Notification | None:
    note = db.query(Notification).filter(Notification.id == notification_id, Notification.user_id == user_id).first()
    if note:
        note.is_read = True
        db.commit()
        db.refresh(note)
    return note


def mark_all_read(db: Session, user_id: int) -> int:
    updated = db.query(Notification).filter(Notification.user_id == user_id, Notification.is_read.is_(False)).update({"is_read": True})
    db.commit()
    return updated


def unread_count(db: Session, user_id: int) -> int:
    return db.query(Notification).filter(Notification.user_id == user_id, Notification.is_read.is_(False)).count()
