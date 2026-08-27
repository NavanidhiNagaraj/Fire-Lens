from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class TaskAcceptRequest(BaseModel):
    notes: Optional[str] = None

class ResponseTaskSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    incident_code: str
    assigned_user_id: Optional[int] = None
    assigned_org: Optional[str] = None
    title: str
    description: str
    priority: str
    status: str
    created_at: datetime
    accepted_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None

class TaskListResponse(BaseModel):
    total: int
    tasks: List[ResponseTaskSchema]
