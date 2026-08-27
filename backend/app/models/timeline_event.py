from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class EventType(str, Enum):
    SATELLITE_DETECTED = "SATELLITE_DETECTED"
    INCIDENT_CREATED = "INCIDENT_CREATED"
    AI_ANALYSIS_COMPLETED = "AI_ANALYSIS_COMPLETED"
    ALERT_APPROVED = "ALERT_APPROVED"
    ALERT_SENT = "ALERT_SENT"
    TASK_CREATED = "TASK_CREATED"
    TASK_ACCEPTED = "TASK_ACCEPTED"
    FIELD_REPORT_SUBMITTED = "FIELD_REPORT_SUBMITTED"
    COMMUNITY_VERIFIED = "COMMUNITY_VERIFIED"
    RESOLVED = "RESOLVED"

class IncidentTimelineEvent(Base):
    __tablename__ = "incident_timeline_events"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    event_type = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    actor_name = Column(String(255), default="FireLens System")
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    incident = relationship("FireIncident", back_populates="timeline_events")
