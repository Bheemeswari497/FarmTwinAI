from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class NotificationOut(BaseModel):
    id: int
    type: str
    message: str
    is_read: bool
    farm_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
