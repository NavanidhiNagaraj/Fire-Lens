from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class FieldReportCreate(BaseModel):
    latitude: float
    longitude: float
    description: str
    fire_visible: bool = True
    smoke_visible: bool = True
    reporter_name: Optional[str] = None
    reporter_phone: Optional[str] = None

class FieldReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    incident_code: str
    reporter_name: str
    reporter_phone: Optional[str] = None
    latitude: float
    longitude: float
    photo_url: Optional[str] = None
    description: str
    fire_visible: bool
    smoke_visible: bool
    verification_status: str
    verified_at: Optional[datetime] = None
    reported_at: datetime

class ReportVerifyRequest(BaseModel):
    status: str = "VERIFIED"  # VERIFIED or REJECTED
    notes: Optional[str] = None
