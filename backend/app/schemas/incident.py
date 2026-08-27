from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel
from app.schemas.weather import WeatherSchema
from app.schemas.risk import RiskFactorsSchema

class LocationSchema(BaseModel):
    latitude: float
    longitude: float

class SatelliteSummarySchema(BaseModel):
    source: str
    detections: int
    first_detected: datetime
    latest_detected: datetime

class IncidentDetailResponse(BaseModel):
    id: str  # Incident code, e.g. "FL-0042"
    db_id: int
    risk_score: float
    risk_level: str
    status: str
    verification_status: str
    location: LocationSchema
    satellite: SatelliteSummarySchema
    weather: Optional[WeatherSchema] = None
    factors: Optional[RiskFactorsSchema] = None
    recommended_action: Optional[str] = None
    recommended_priority: Optional[str] = None
    explanation: Optional[str] = None
    is_demo: bool = False
    created_at: datetime
    updated_at: datetime

class IncidentListItem(BaseModel):
    id: str
    db_id: int
    center_latitude: float
    center_longitude: float
    detection_count: int
    total_frp: float
    risk_score: float
    risk_level: str
    status: str
    verification_status: str
    first_detected_at: datetime
    last_detected_at: datetime
    is_demo: bool

class IncidentListResponse(BaseModel):
    total: int
    incidents: List[IncidentListItem]
