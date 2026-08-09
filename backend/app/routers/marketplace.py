from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.crud import marketplace as market_crud
from app.schemas.marketplace import ListingCreate, ListingUpdate, ListingOut

router = APIRouter(prefix="/api/marketplace", tags=["Marketplace"])


@router.get("/listings", response_model=list[ListingOut])
def browse_listings(category: Optional[str] = None, search: Optional[str] = None,
                     db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return market_crud.list_listings(db, category, search)


@router.get("/my-listings", response_model=list[ListingOut])
def my_listings(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return market_crud.list_my_listings(db, current_user.id)


@router.post("/listings", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
def create_listing(payload: ListingCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return market_crud.create_listing(db, payload, current_user.id)


@router.put("/listings/{listing_id}", response_model=ListingOut)
def update_listing(listing_id: int, payload: ListingUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    listing = market_crud.get_listing(db, listing_id)
    if not listing or listing.seller_id != current_user.id:
        raise HTTPException(status_code=404, detail="Listing not found")
    return market_crud.update_listing(db, listing, payload)


@router.delete("/listings/{listing_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_listing(listing_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    listing = market_crud.get_listing(db, listing_id)
    if not listing or listing.seller_id != current_user.id:
        raise HTTPException(status_code=404, detail="Listing not found")
    market_crud.delete_listing(db, listing)
    return None
