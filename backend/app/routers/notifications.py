"""
Notification center: list, mark-read, mark-all-read, unread count.
Notifications are created by other modules (farm creation, soil analysis,
etc.) via app.crud.notification.create_notification — this router only
exposes read/update endpoints to the frontend.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud import notification as notification_crud
from app.schemas.notification import NotificationOut

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("", response_model=list[NotificationOut])
def list_my_notifications(unread_only: bool = False, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return notification_crud.list_notifications(db, current_user.id, unread_only)


@router.get("/unread-count")
def get_unread_count(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return {"count": notification_crud.unread_count(db, current_user.id)}


@router.post("/{notification_id}/read", response_model=NotificationOut)
def mark_one_read(notification_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    note = notification_crud.mark_read(db, current_user.id, notification_id)
    if not note:
        raise HTTPException(status_code=404, detail="Notification not found")
    return note


@router.post("/read-all")
def mark_all_notifications_read(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    updated = notification_crud.mark_all_read(db, current_user.id)
    return {"updated": updated}
