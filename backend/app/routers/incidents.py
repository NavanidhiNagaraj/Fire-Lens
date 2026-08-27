from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.fire_incident import FireIncident, IncidentStatus, RiskLevel
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset
from app.models.risk_assessment import RiskAssessment
from app.models.timeline_event import IncidentTimelineEvent
from app.schemas.incident import IncidentDetailResponse, IncidentListResponse, IncidentListItem, LocationSchema, SatelliteSummarySchema
from app.schemas.risk import RiskAssessmentResponse, RiskFactorsSchema
from app.schemas.asset import AssetListResponse, NearbyAssetSchema
from app.schemas.timeline import IncidentTimelineResponse, TimelineEventResponse
from app.schemas.weather import WeatherSchema

router = APIRouter(prefix="/incidents", tags=["Fire Incidents"])

def resolve_incident(ident: str, db: Session) -> FireIncident:
    if ident.isdigit():
        inc = db.query(FireIncident).filter(FireIncident.id == int(ident)).first()
    else:
        inc = db.query(FireIncident).filter(FireIncident.incident_code == ident).first()
    if not inc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Incident '{ident}' not found")
    return inc

@router.get("", response_model=IncidentListResponse, summary="List all active and monitored fire incidents")
def list_incidents(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    risk_level: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db)
):
    query = db.query(FireIncident)
    if status_filter:
        query = query.filter(FireIncident.status == status_filter)
    if risk_level:
        query = query.filter(FireIncident.risk_level == risk_level)

    total = query.count()
    incidents = query.order_by(FireIncident.risk_score.desc(), FireIncident.last_detected_at.desc()).offset(offset).limit(limit).all()

    items = [
        IncidentListItem(
            id=inc.incident_code,
            db_id=inc.id,
            center_latitude=inc.center_latitude,
            center_longitude=inc.center_longitude,
            detection_count=inc.detection_count,
            total_frp=inc.total_frp,
            risk_score=inc.risk_score,
            risk_level=inc.risk_level,
            status=inc.status,
            verification_status=inc.verification_status,
            first_detected_at=inc.first_detected_at,
            last_detected_at=inc.last_detected_at,
            is_demo=inc.is_demo
        ) for inc in incidents
    ]

    return {"total": total, "incidents": items}

@router.get("/{ident}", response_model=IncidentDetailResponse, summary="Get full incident intelligence and analysis details")
def get_incident_detail(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    
    # Weather
    latest_weather = db.query(WeatherRecord).filter(WeatherRecord.incident_id == inc.id).order_by(WeatherRecord.recorded_at.desc()).first()
    weather_schema = None
    if latest_weather:
        weather_schema = WeatherSchema(
            temperature=latest_weather.temperature,
            humidity=latest_weather.relative_humidity,
            precipitation=latest_weather.precipitation,
            wind_speed=latest_weather.wind_speed,
            wind_direction=latest_weather.wind_direction,
            weather_code=latest_weather.weather_code,
            forecast_summary=latest_weather.forecast_summary,
            recorded_at=latest_weather.recorded_at
        )

    # Risk Assessment
    assessment = db.query(RiskAssessment).filter(RiskAssessment.incident_id == inc.id).order_by(RiskAssessment.assessed_at.desc()).first()
    factors_schema = None
    rec_action = None
    rec_priority = None
    explanation = None

    if assessment:
        factors_schema = RiskFactorsSchema(
            population_proximity=assessment.population_proximity_factor,
            wind_risk=assessment.wind_risk_factor,
            fire_intensity=assessment.fire_intensity_factor,
            critical_infrastructure=assessment.critical_infrastructure_factor,
            verification_confidence=assessment.verification_confidence_factor
        )
        rec_action = assessment.recommended_action
        rec_priority = assessment.recommended_priority
        explanation = assessment.explanation_text

    return IncidentDetailResponse(
        id=inc.incident_code,
        db_id=inc.id,
        risk_score=inc.risk_score,
        risk_level=inc.risk_level,
        status=inc.status,
        verification_status=inc.verification_status,
        location=LocationSchema(latitude=inc.center_latitude, longitude=inc.center_longitude),
        satellite=SatelliteSummarySchema(
            source="FireLens Demo Dataset" if inc.is_demo else "NASA FIRMS",
            detections=inc.detection_count,
            first_detected=inc.first_detected_at,
            latest_detected=inc.last_detected_at
        ),
        weather=weather_schema,
        factors=factors_schema,
        recommended_action=rec_action,
        recommended_priority=rec_priority,
        explanation=explanation,
        is_demo=inc.is_demo,
        created_at=inc.created_at,
        updated_at=inc.updated_at
    )

@router.get("/{ident}/risk", response_model=RiskAssessmentResponse, summary="Get 5-factor risk score breakdown and reasoning")
def get_incident_risk(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    assessment = db.query(RiskAssessment).filter(RiskAssessment.incident_id == inc.id).order_by(RiskAssessment.assessed_at.desc()).first()
    if not assessment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No risk assessment generated yet. Call /analyze first.")
    
    return RiskAssessmentResponse(
        risk_score=assessment.total_risk_score,
        risk_level=assessment.risk_level,
        factors=RiskFactorsSchema(
            population_proximity=assessment.population_proximity_factor,
            wind_risk=assessment.wind_risk_factor,
            fire_intensity=assessment.fire_intensity_factor,
            critical_infrastructure=assessment.critical_infrastructure_factor,
            verification_confidence=assessment.verification_confidence_factor
        ),
        recommended_action=assessment.recommended_action,
        recommended_priority=assessment.recommended_priority,
        explanation=assessment.explanation_text,
        assessed_at=assessment.assessed_at
    )

@router.get("/{ident}/assets", response_model=AssetListResponse, summary="Get nearby critical assets (villages, hospitals, schools, roads, forests)")
def get_incident_assets(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    assets = db.query(NearbyAsset).filter(NearbyAsset.incident_id == inc.id).order_by(NearbyAsset.distance_km.asc()).all()
    return {
        "incident_id": inc.id,
        "incident_code": inc.incident_code,
        "total_assets": len(assets),
        "assets": assets
    }

@router.get("/{ident}/timeline", response_model=IncidentTimelineResponse, summary="Get chronological event and audit timeline")
def get_incident_timeline(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    events = db.query(IncidentTimelineEvent).filter(IncidentTimelineEvent.incident_id == inc.id).order_by(IncidentTimelineEvent.created_at.asc()).all()
    return {
        "incident_code": inc.incident_code,
        "total_events": len(events),
        "events": events
    }
