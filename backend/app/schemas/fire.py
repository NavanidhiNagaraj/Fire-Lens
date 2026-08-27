from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class FireDetectionSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    latitude: float
    longitude: float
    acq_date: str
    acq_time: str
    acquisition_timestamp: datetime
    satellite: str
    instrument: str
    confidence: Optional[str] = None
    brightness: Optional[float] = None
    bright_t31: Optional[float] = None
    frp: Optional[float] = None
    scan: Optional[float] = None
    track: Optional[float] = None
    daynight: Optional[str] = None
    source: str
    is_demo: bool
    fetched_at: datetime
    incident_id: Optional[int] = None

class FireListResponse(BaseModel):
    total: int
    mode: str
    source: str
    detections: List[FireDetectionSchema]

class FirmsStatusResponse(BaseModel):
    source: str
    mode: str
    last_fetch: Optional[datetime] = None
    latest_detection: Optional[datetime] = None
    detections_last_3_hours: int
    detections_last_24_hours: int
