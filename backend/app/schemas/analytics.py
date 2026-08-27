from typing import List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class IncidentsByRiskItem(BaseModel):
    risk_level: str
    count: int

class IncidentsByStatusItem(BaseModel):
    status: str
    count: int

class DetectionsOverTimeItem(BaseModel):
    date_hour: str
    detection_count: int

class AnalyticsSummaryResponse(BaseModel):
    active_incidents: int
    critical_incidents: int
    high_risk_incidents: int
    verified_incidents: int
    alerts_sent: int
    response_tasks_total: int
    response_tasks_completed: int
    average_response_time_minutes: float
    incidents_by_risk: List[IncidentsByRiskItem]
    incidents_by_status: List[IncidentsByStatusItem]
    detections_last_24_hours: int
    detections_over_time: List[DetectionsOverTimeItem]
