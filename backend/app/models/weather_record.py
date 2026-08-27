from datetime import datetime, timezone
from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class WeatherRecord(Base):
    __tablename__ = "weather_records"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("fire_incidents.id", ondelete="CASCADE"), nullable=False, index=True)
    temperature = Column(Float, nullable=False)
    relative_humidity = Column(Float, nullable=False)
    precipitation = Column(Float, default=0.0)
    wind_speed = Column(Float, nullable=False)
    wind_direction = Column(Float, nullable=False)
    weather_code = Column(Integer, nullable=True)
    forecast_summary = Column(String(255), nullable=True)
    recorded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    incident = relationship("FireIncident", back_populates="weather_records")
