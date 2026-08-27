from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class TimelineEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    event_type: str
    title: str
    description: str
    actor_name: str
    metadata_json: Optional[str] = None
    created_at: datetime

class IncidentTimelineResponse(BaseModel):
    incident_code: str
    total_events: int
    events: List[TimelineEventResponse]
