from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class AssetType(str, Enum):
    VILLAGE = "VILLAGE"
    HOSPITAL = "HOSPITAL"
    SCHOOL = "SCHOOL"
    ROAD = "ROAD"
    FOREST = "FOREST"
    PROTECTED_AREA = "PROTECTED_AREA"

class NearbyAsset(Base):
    __tablename__ = "nearby_assets"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    asset_type = Column(String(50), nullable=False)
    name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    bearing_deg = Column(Float, nullable=True)
    is_threatened = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    incident = relationship("FireIncident", back_populates="nearby_assets")
