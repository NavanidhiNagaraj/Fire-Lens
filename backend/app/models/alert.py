from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class AlertLevel(str, Enum):
    ADVISORY = "ADVISORY"
    WARNING = "WARNING"
    EMERGENCY = "EMERGENCY"
    CRITICAL = "CRITICAL"

class AlertStatus(str, Enum):
    DRAFT = "DRAFT"
    APPROVED = "APPROVED"
    SENT = "SENT"
    FAILED = "FAILED"

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    approved_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    alert_level = Column(String(50), default=AlertLevel.WARNING.value)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(50), default=AlertStatus.APPROVED.value)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    approved_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    sent_at = Column(DateTime, nullable=True)

    incident = relationship("FireIncident", back_populates="alerts")
    approved_by = relationship("User")
    recipients = relationship("AlertRecipient", back_populates="alert", cascade="all, delete-orphan")

class AlertRecipient(Base):
    __tablename__ = "alert_recipients"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(Integer, ForeignKey("alerts.id", ondelete="CASCADE"), nullable=False, index=True)
    recipient_type = Column(String(50), nullable=False)
    recipient_name = Column(String(255), nullable=False)
    contact_info = Column(String(255), nullable=False)
    channel = Column(String(50), nullable=False)
    status = Column(String(50), default="SENT")
    sent_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    alert = relationship("Alert", back_populates="recipients")
