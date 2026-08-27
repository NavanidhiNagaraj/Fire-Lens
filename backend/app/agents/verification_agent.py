from datetime import datetime, timezone
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.fire_incident import FireIncident, IncidentStatus, VerificationStatus
from app.models.community_report import CommunityReport, ReportVerificationStatus
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.models.user import User
from app.agents.risk_agent import RiskAgent
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset
from app.core.logging_config import logger

class VerificationAgent:
    @classmethod
    def verify_field_report(
        cls,
        report_id: int,
        verifier_user: User,
        status_value: str,
        notes: Optional[str],
        db: Session
    ) -> Dict[str, Any]:
        """
        Verify an on-ground field report, upgrade incident verification status,
        recalculate risk score, and emit timeline events.
        """
        report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
        if not report:
            raise ValueError(f"Report ID {report_id} not found")

        incident = db.query(FireIncident).filter(FireIncident.id == report.incident_id).first()
        if not incident:
            raise ValueError(f"Incident {report.incident_id} not found")

        now_utc = datetime.now(timezone.utc)
        report.verification_status = status_value
        report.verified_by_user_id = verifier_user.id
        report.verified_at = now_utc

        if status_value == ReportVerificationStatus.VERIFIED.value:
            incident.verification_status = VerificationStatus.COMMUNITY_VERIFIED.value
            incident.status = IncidentStatus.COMMUNITY_VERIFIED.value

            # Recalculate Risk
            latest_weather = db.query(WeatherRecord).filter(WeatherRecord.incident_id == incident.id).order_by(WeatherRecord.recorded_at.desc()).first()
            if not latest_weather:
                latest_weather = WeatherRecord(
                    incident_id=incident.id,
                    temperature=30.0,
                    relative_humidity=40.0,
                    wind_speed=20.0,
                    wind_direction=135.0
                )
            assets = db.query(NearbyAsset).filter(NearbyAsset.incident_id == incident.id).all()
            
            risk_result = RiskAgent.evaluate_incident(incident, latest_weather, assets, db)

            # Add Timeline Event
            t_event = IncidentTimelineEvent(
                incident_id=incident.id,
                event_type=EventType.COMMUNITY_VERIFIED.value,
                title=f"Incident Confirmed: Field Verification Complete",
                description=f"Field report #{report.id} confirmed by {verifier_user.full_name or verifier_user.email}. Risk recalculated to {incident.risk_score:.1f}/100.",
                actor_name=verifier_user.full_name or verifier_user.email,
                created_at=now_utc
            )
            db.add(t_event)
            db.commit()

            return {
                "report_id": report.id,
                "verification_status": status_value,
                "incident_status": incident.status,
                "new_risk_score": incident.risk_score,
                "new_risk_level": incident.risk_level
            }
        else:
            db.commit()
            return {
                "report_id": report.id,
                "verification_status": status_value,
                "incident_status": incident.status,
                "new_risk_score": incident.risk_score,
                "new_risk_level": incident.risk_level
            }
