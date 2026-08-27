from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    total_risk_score = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False)
    population_proximity_factor = Column(Float, nullable=False)
    wind_risk_factor = Column(Float, nullable=False)
    fire_intensity_factor = Column(Float, nullable=False)
    critical_infrastructure_factor = Column(Float, nullable=False)
    verification_confidence_factor = Column(Float, nullable=False)
    explanation_text = Column(Text, nullable=False)
    recommended_action = Column(String(100), nullable=False)
    recommended_priority = Column(String(50), nullable=False)
    assessed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    incident = relationship("FireIncident", back_populates="risk_assessments")
