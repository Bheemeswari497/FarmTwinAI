from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class MarketplaceListing(Base):
    __tablename__ = "marketplace_listings"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    title = Column(String(150), nullable=False)
    category = Column(String(50), nullable=False)  # Vegetables | Rice | Cotton | Fruits | Seeds
    price = Column(Float, nullable=False)
    quantity = Column(Float, nullable=True)
    unit = Column(String(20), nullable=True, default="kg")
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    seller = relationship("User")
