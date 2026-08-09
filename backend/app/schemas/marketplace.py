from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator
from app.services.category_mapper import ALLOWED_CATEGORIES


class ListingCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    category: str
    price: float = Field(..., gt=0)
    quantity: Optional[float] = None
    unit: Optional[str] = "kg"
    description: Optional[str] = None
    image_url: Optional[str] = None

    @field_validator("category")
    @classmethod
    def _validate_category(cls, v):
        if v not in ALLOWED_CATEGORIES:
            raise ValueError(f"category must be one of {ALLOWED_CATEGORIES}")
        return v


class ListingUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None

    @field_validator("category")
    @classmethod
    def _validate_category(cls, v):
        if v is not None and v not in ALLOWED_CATEGORIES:
            raise ValueError(f"category must be one of {ALLOWED_CATEGORIES}")
        return v


class SellerOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str] = None

    class Config:
        from_attributes = True


class ListingOut(BaseModel):
    id: int
    seller_id: int
    title: str
    category: str
    price: float
    quantity: Optional[float] = None
    unit: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime
    seller: SellerOut

    class Config:
        from_attributes = True
