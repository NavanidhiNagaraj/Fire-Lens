from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class ReportVerificationStatus(str, Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class CommunityReport(Base):
    __tablename__ = "community_reports"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    reporter_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    reporter_name = Column(String(255), nullable=False)
    reporter_phone = Column(String(50), nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    photo_url = Column(String(500), nullable=True)
    description = Column(Text, nullable=False)
    fire_visible = Column(Boolean, default=True)
    smoke_visible = Column(Boolean, default=True)
    verification_status = Column(String(50), default=ReportVerificationStatus.PENDING.value)
    verified_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    reported_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    incident = relationship("FireIncident", back_populates="community_reports")
    reporter = relationship("User", foreign_keys=[reporter_user_id])
    verified_by = relationship("User", foreign_keys=[verified_by_user_id])
