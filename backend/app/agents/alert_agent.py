from typing import Dict, Any, Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.fire_incident import FireIncident, IncidentStatus
from app.models.alert import Alert, AlertLevel, AlertStatus
from app.models.response_task import ResponseTask, TaskPriority, TaskStatus
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.models.user import User
from app.services.notification_service import NotificationService
from app.core.logging_config import logger

class AlertAgent:
    @classmethod
    def create_approved_alert(
        cls,
        incident: FireIncident,
        admin_user: User,
        alert_level: str,
        custom_message: Optional[str],
        assign_org: str,
        db: Session
    ) -> Alert:
        """
        Create and dispatch an emergency alert with ADMIN authorization,
        spawn corresponding NGO response tasks, and log timeline events.
        """
        now_utc = datetime.now(timezone.utc)

        title = f"[{alert_level}] Wildfire Alert: Incident {incident.incident_code}"
        msg = custom_message or (
            f"Wildfire incident {incident.incident_code} (Risk Score: {incident.risk_score:.1f}/100, Level: {incident.risk_level}) "
            f"has been approved for emergency response near coordinates ({incident.center_latitude:.4f}, {incident.center_longitude:.4f})."
        )

        # 1. Create Alert Record
        alert = Alert(
            incident_id=incident.id,
            approved_by_user_id=admin_user.id,
            alert_level=alert_level,
            title=title,
            message=msg,
            status=AlertStatus.APPROVED.value,
            created_at=now_utc,
            approved_at=now_utc
        )
        db.add(alert)
        db.flush()

        # 2. Dispatch Notifications
        NotificationService.dispatch_alert(alert, incident, db)

        # 3. Create NGO Response Task
        task_priority = TaskPriority.URGENT.value if incident.risk_score >= 80.0 else TaskPriority.HIGH.value
        task = ResponseTask(
            incident_id=incident.id,
            assigned_org=assign_org or "Disaster Rapid Response Team",
            title=f"Deploy Ground Response: {incident.incident_code}",
            description=f"Field verification and containment deployment for {incident.incident_code}. {msg}",
            priority=task_priority,
            status=TaskStatus.NEW.value,
            created_at=now_utc
        )
        db.add(task)

        # 4. Update Incident Status
        incident.status = IncidentStatus.ALERT_APPROVED.value
        incident.updated_at = now_utc

        # 5. Timeline Events
        t1 = IncidentTimelineEvent(
            incident_id=incident.id,
            event_type=EventType.ALERT_APPROVED.value,
            title=f"Emergency Alert Approved by Admin ({admin_user.email})",
            description=f"Alert level '{alert_level}' sanctioned. Dispatched notifications to response teams.",
            actor_name=admin_user.full_name or admin_user.email,
            created_at=now_utc
        )
        t2 = IncidentTimelineEvent(
            incident_id=incident.id,
            event_type=EventType.TASK_CREATED.value,
            title=f"NGO Task Assigned to {assign_org}",
            description=f"Response task #{task.id} generated with priority {task_priority}.",
            actor_name="Alert Agent",
            created_at=now_utc
        )
        db.add_all([t1, t2])
        db.commit()
        db.refresh(alert)

        logger.info(f"Alert {alert.id} approved and dispatched for incident {incident.incident_code}")
        return alert
