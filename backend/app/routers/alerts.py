from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.alert import Alert
from app.models.fire_incident import FireIncident
from app.models.user import User
from app.schemas.alert import AlertResponse, AlertApproveRequest
from app.agents.alert_agent import AlertAgent
from app.core.auth_deps import require_admin, get_current_user
from app.routers.incidents import resolve_incident

router = APIRouter(tags=["Alerts & Approval Workflow"])

@router.get("/alerts", response_model=List[AlertResponse], summary="List all approved and dispatched wildfire emergency alerts")
def list_alerts(db: Session = Depends(get_db)):
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).all()
    results = []
    for a in alerts:
        inc = db.query(FireIncident).filter(FireIncident.id == a.incident_id).first()
        results.append(
            AlertResponse(
                id=a.id,
                incident_id=a.incident_id,
                incident_code=inc.incident_code if inc else f"INC-{a.incident_id}",
                alert_level=a.alert_level,
                title=a.title,
                message=a.message,
                status=a.status,
                approved_by_email=a.approved_by.email if a.approved_by else "System",
                created_at=a.created_at,
                approved_at=a.approved_at,
                sent_at=a.sent_at,
                recipients=a.recipients
            )
        )
    return results

@router.post("/incidents/{ident}/approve-alert", response_model=AlertResponse, summary="ADMIN ONLY: Approve and issue emergency wildfire alert")
def approve_alert(
    ident: str,
    body: AlertApproveRequest = AlertApproveRequest(),
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    inc = resolve_incident(ident, db)
    
    alert = AlertAgent.create_approved_alert(
        incident=inc,
        admin_user=current_admin,
        alert_level=body.alert_level or "WARNING",
        custom_message=body.custom_message,
        assign_org=body.assign_org or "Disaster Rapid Response Team",
        db=db
    )

    return AlertResponse(
        id=alert.id,
        incident_id=alert.incident_id,
        incident_code=inc.incident_code,
        alert_level=alert.alert_level,
        title=alert.title,
        message=alert.message,
        status=alert.status,
        approved_by_email=current_admin.email,
        created_at=alert.created_at,
        approved_at=alert.approved_at,
        sent_at=alert.sent_at,
        recipients=alert.recipients
    )
