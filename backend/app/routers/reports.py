from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Form, File, UploadFile, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.community_report import CommunityReport, ReportVerificationStatus
from app.models.fire_incident import FireIncident, VerificationStatus
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset
from app.agents.risk_agent import RiskAgent
from app.schemas.report import FieldReportResponse
from app.utils.file_utils import save_upload_image
from app.config import settings
from app.routers.incidents import resolve_incident

router = APIRouter(tags=["Field Reports & Ground Truth"])

@router.post("/incidents/{ident}/reports", response_model=FieldReportResponse, summary="Submit community / field ground truth observation report with optional photo")
async def submit_field_report(
    ident: str,
    latitude: float = Form(..., description="GPS Latitude"),
    longitude: float = Form(..., description="GPS Longitude"),
    description: str = Form(..., description="Observation description"),
    fire_visible: bool = Form(default=True, description="Is active flame or fire front visible?"),
    smoke_visible: bool = Form(default=True, description="Is smoke plume visible?"),
    reporter_name: Optional[str] = Form(default="Field Responder"),
    reporter_phone: Optional[str] = Form(default=None),
    photo: Optional[UploadFile] = File(default=None, description="Field observation photograph"),
    db: Session = Depends(get_db)
):
    inc = resolve_incident(ident, db)
    photo_url = None
    if photo and photo.filename:
        photo_url = await save_upload_image(photo, upload_dir=settings.UPLOAD_DIR)

    now_utc = datetime.now(timezone.utc)
    report = CommunityReport(
        incident_id=inc.id,
        reporter_name=reporter_name or "Field Responder",
        reporter_phone=reporter_phone,
        latitude=latitude,
        longitude=longitude,
        photo_url=photo_url,
        description=description,
        fire_visible=fire_visible,
        smoke_visible=smoke_visible,
        verification_status=ReportVerificationStatus.PENDING.value,
        reported_at=now_utc
    )
    db.add(report)
    db.flush()

    # Update incident state if previously only satellite
    if inc.verification_status == VerificationStatus.SATELLITE_ONLY.value:
        inc.verification_status = VerificationStatus.COMMUNITY_REPORTED.value

    # Recalculate risk score with updated verification status
    latest_weather = db.query(WeatherRecord).filter(WeatherRecord.incident_id == inc.id).order_by(WeatherRecord.recorded_at.desc()).first()
    if not latest_weather:
        latest_weather = WeatherRecord(incident_id=inc.id, temperature=30.0, relative_humidity=40.0, wind_speed=20.0, wind_direction=135.0)
    assets = db.query(NearbyAsset).filter(NearbyAsset.incident_id == inc.id).all()
    RiskAgent.evaluate_incident(inc, latest_weather, assets, db)

    # Timeline event
    t_event = IncidentTimelineEvent(
        incident_id=inc.id,
        event_type=EventType.FIELD_REPORT_SUBMITTED.value,
        title=f"Field Report #{report.id} Submitted",
        description=f"Observation logged by {reporter_name} at ({latitude:.4f}, {longitude:.4f}). Active Fire: {fire_visible}, Smoke: {smoke_visible}.",
        actor_name=reporter_name or "Community Responder",
        created_at=now_utc
    )
    db.add(t_event)
    db.commit()
    db.refresh(report)

    return FieldReportResponse(
        id=report.id,
        incident_id=report.incident_id,
        incident_code=inc.incident_code,
        reporter_name=report.reporter_name,
        reporter_phone=report.reporter_phone,
        latitude=report.latitude,
        longitude=report.longitude,
        photo_url=report.photo_url,
        description=report.description,
        fire_visible=report.fire_visible,
        smoke_visible=report.smoke_visible,
        verification_status=report.verification_status,
        verified_at=report.verified_at,
        reported_at=report.reported_at
    )

@router.get("/incidents/{ident}/reports", response_model=List[FieldReportResponse], summary="List all field verification reports for an incident")
def get_incident_reports(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    reports = db.query(CommunityReport).filter(CommunityReport.incident_id == inc.id).order_by(CommunityReport.reported_at.desc()).all()
    return [
        FieldReportResponse(
            id=r.id,
            incident_id=r.incident_id,
            incident_code=inc.incident_code,
            reporter_name=r.reporter_name,
            reporter_phone=r.reporter_phone,
            latitude=r.latitude,
            longitude=r.longitude,
            photo_url=r.photo_url,
            description=r.description,
            fire_visible=r.fire_visible,
            smoke_visible=r.smoke_visible,
            verification_status=r.verification_status,
            verified_at=r.verified_at,
            reported_at=r.reported_at
        ) for r in reports
    ]
