from sqlalchemy.orm import Session
from app.models.marketplace import MarketplaceListing
from app.services.category_mapper import resolve_category


def list_listings(db: Session, category: str | None = None, search: str | None = None):
    q = db.query(MarketplaceListing)
    if category:
        q = q.filter(MarketplaceListing.category == category)
    if search:
        q = q.filter(MarketplaceListing.title.ilike(f"%{search}%"))
    return q.order_by(MarketplaceListing.created_at.desc()).all()


def list_my_listings(db: Session, seller_id: int):
    return db.query(MarketplaceListing).filter(MarketplaceListing.seller_id == seller_id).order_by(MarketplaceListing.created_at.desc()).all()


def get_listing(db: Session, listing_id: int):
    return db.query(MarketplaceListing).filter(MarketplaceListing.id == listing_id).first()


def create_listing(db: Session, payload, seller_id: int):
    data = payload.model_dump()
    data["category"] = resolve_category(data.get("title", ""), data.get("category"))
    listing = MarketplaceListing(**data, seller_id=seller_id)
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return listing


def update_listing(db: Session, listing: MarketplaceListing, payload):
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(listing, field, value)
    # Re-resolve category if either the title or category changed, so
    # renaming "Vegetables Mix" -> "Alphonso Mangoes" also fixes the category.
    if "title" in data or "category" in data:
        listing.category = resolve_category(listing.title, listing.category)
    db.commit()
    db.refresh(listing)
    return listing


def delete_listing(db: Session, listing: MarketplaceListing):
    db.delete(listing)
    db.commit()


def repair_miscategorized_listings(db: Session) -> int:
    """One-time data-repair pass: fixes any already-stored listings whose
    category doesn't match what their title implies (e.g. a 'Paddy'
    listing incorrectly saved as Vegetables before this fix existed)."""
    from app.services.category_mapper import infer_category
    fixed = 0
    for listing in db.query(MarketplaceListing).all():
        correct = infer_category(listing.title)
        if correct and listing.category != correct:
            listing.category = correct
            fixed += 1
    if fixed:
        db.commit()
    return fixed
