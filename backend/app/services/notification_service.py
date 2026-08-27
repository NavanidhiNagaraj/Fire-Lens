from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.config import settings
from app.models.alert import Alert, AlertRecipient
from app.models.fire_incident import FireIncident
from app.core.logging_config import logger

class NotificationService:
    DEFAULT_RECIPIENTS = [
        {"type": "NGO", "name": "Disaster Rapid Response Team", "contact": "+91-9876543210", "channel": "SMS"},
        {"type": "FOREST_OFFICER", "name": "District Forest Range Officer", "contact": "forest.range@tn.gov.in", "channel": "EMAIL"},
        {"type": "DISASTER_MANAGEMENT", "name": "State Emergency Ops Centre", "contact": "+91-8012345678", "channel": "WHATSAPP"},
        {"type": "COMMUNITY", "name": "Village Sarpanch & Ward Members", "contact": "+91-9988776655", "channel": "PUSH"}
    ]

    @classmethod
    def dispatch_alert(
        cls,
        alert: Alert,
        incident: FireIncident,
        db: Session,
        custom_recipients: Optional[List[Dict[str, str]]] = None
    ) -> List[AlertRecipient]:
        """Dispatch notifications across configured channels and log delivery receipts."""
        recipients_list = custom_recipients or cls.DEFAULT_RECIPIENTS
        delivery_records: List[AlertRecipient] = []
        now_utc = datetime.now(timezone.utc)

        for rec in recipients_list:
            # Demo/mock delivery mode
            logger.info(
                f"[NOTIFICATION DISPATCH - MODE: {settings.NOTIFICATION_MODE.upper()}] "
                f"Channel={rec.get('channel')} | Recipient={rec.get('name')} ({rec.get('contact')}) | "
                f"Alert=[{alert.alert_level}] {alert.title}"
            )

            recipient_obj = AlertRecipient(
                alert_id=alert.id,
                recipient_type=rec.get("type", "NGO"),
                recipient_name=rec.get("name", "Responder"),
                contact_info=rec.get("contact", "demo@firelens.org"),
                channel=rec.get("channel", "SMS"),
                status="SENT",
                sent_at=now_utc
            )
            db.add(recipient_obj)
            delivery_records.append(recipient_obj)

        alert.sent_at = now_utc
        alert.status = "SENT"
        db.commit()

        return delivery_records
