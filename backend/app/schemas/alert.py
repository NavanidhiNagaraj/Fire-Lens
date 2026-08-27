from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class AlertRecipientSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    recipient_type: str
    recipient_name: str
    contact_info: str
    channel: str
    status: str
    sent_at: datetime

class AlertApproveRequest(BaseModel):
    alert_level: Optional[str] = "WARNING"
    custom_message: Optional[str] = None
    assign_org: Optional[str] = "Disaster Rapid Response Team"
    target_recipients: Optional[List[str]] = None

class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    incident_id: int
    incident_code: str
    alert_level: str
    title: str
    message: str
    status: str
    approved_by_email: Optional[str] = None
    created_at: datetime
    approved_at: datetime
    sent_at: Optional[datetime] = None
    recipients: List[AlertRecipientSchema] = []
