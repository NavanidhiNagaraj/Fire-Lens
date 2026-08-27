from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.database import Base

class FireDetection(Base):
    __tablename__ = "fire_detections"

    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float, nullable=False, index=True)
    longitude = Column(Float, nullable=False, index=True)
    acq_date = Column(String(20), nullable=False)
    acq_time = Column(String(10), nullable=False)
    acquisition_timestamp = Column(DateTime, nullable=False, index=True)
    satellite = Column(String(50), nullable=False)
    instrument = Column(String(50), nullable=False)
    confidence = Column(String(20), nullable=True)
    brightness = Column(Float, nullable=True)
    bright_t31 = Column(Float, nullable=True)
    frp = Column(Float, nullable=True)
    scan = Column(Float, nullable=True)
    track = Column(Float, nullable=True)
    daynight = Column(String(5), nullable=True)
    source = Column(String(100), nullable=False)
    is_demo = Column(Boolean, default=False)
    fetched_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="SET NULL"), nullable=True, index=True)
    incident = relationship("FireIncident", back_populates="detections")

    __table_args__ = (
        Index("idx_fire_detection_unique_point", "latitude", "longitude", "acquisition_timestamp", "satellite"),
    )
