from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from app.database import Base

class IncidentStatus(str, Enum):
    NEW = "NEW"
    AI_ANALYZED = "AI_ANALYZED"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    ALERT_APPROVED = "ALERT_APPROVED"
    IN_PROGRESS = "IN_PROGRESS"
    COMMUNITY_VERIFIED = "COMMUNITY_VERIFIED"
    RESOLVED = "RESOLVED"

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class VerificationStatus(str, Enum):
    SATELLITE_ONLY = "SATELLITE_ONLY"
    COMMUNITY_REPORTED = "COMMUNITY_REPORTED"
    COMMUNITY_VERIFIED = "COMMUNITY_VERIFIED"
    MANUALLY_VERIFIED = "MANUALLY_VERIFIED"

class FireIncident(Base):
    __tablename__ = "fire_incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(50), unique=True, index=True, nullable=False)
    center_latitude = Column(Float, nullable=False, index=True)
    center_longitude = Column(Float, nullable=False, index=True)
    geometry_geojson = Column(Text, nullable=True)
    first_detected_at = Column(DateTime, nullable=False)
    last_detected_at = Column(DateTime, nullable=False)
    detection_count = Column(Integer, default=1)
    total_frp = Column(Float, default=0.0)
    risk_score = Column(Float, default=0.0)
    risk_level = Column(String(20), default=RiskLevel.LOW.value)
    status = Column(String(30), default=IncidentStatus.NEW.value)
    verification_status = Column(String(30), default=VerificationStatus.SATELLITE_ONLY.value)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    detections = relationship("FireDetection", back_populates="incident")
    weather_records = relationship("WeatherRecord", back_populates="incident", cascade="all, delete-orphan")
    nearby_assets = relationship("NearbyAsset", back_populates="incident", cascade="all, delete-orphan")
    risk_assessments = relationship("RiskAssessment", back_populates="incident", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="incident", cascade="all, delete-orphan")
    response_tasks = relationship("ResponseTask", back_populates="incident", cascade="all, delete-orphan")
    community_reports = relationship("CommunityReport", back_populates="incident", cascade="all, delete-orphan")
    timeline_events = relationship("IncidentTimelineEvent", back_populates="incident", cascade="all, delete-orphan")
