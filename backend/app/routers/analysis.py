from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.fire_incident import FireIncident
from app.models.risk_assessment import RiskAssessment
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.services.weather_service import WeatherService
from app.services.geospatial_service import GeospatialService
from app.agents.risk_agent import RiskAgent
from app.agents.explanation_agent import ExplanationAgent
from app.agents.planning_agent import PlanningAgent
from app.schemas.risk import AIAnalysisResponse, RiskFactorsSchema
from app.routers.incidents import resolve_incident

router = APIRouter(prefix="/incidents", tags=["AI Analysis Engine"])

@router.post("/{ident}/analyze", response_model=AIAnalysisResponse, summary="Run on-demand AI analysis (Geospatial + Weather + Risk + Explanation + Planning)")
async def analyze_incident(ident: str, db: Session = Depends(get_db)):
    inc = resolve_incident(ident, db)
    now_utc = datetime.now(timezone.utc)

    # 1. Identify nearby assets
    assets = GeospatialService.find_and_associate_assets(
        incident_id=inc.id,
        center_lat=inc.center_latitude,
        center_lon=inc.center_longitude,
        db=db
    )

    # 2. Fetch current weather and wind
    weather = await WeatherService.get_weather(
        lat=inc.center_latitude,
        lon=inc.center_longitude,
        db=db,
        incident_id=inc.id
    )

    # 3. Evaluate 5-factor risk score
    risk_eval = RiskAgent.evaluate_incident(inc, weather, assets, db)
    risk_score = risk_eval["risk_score"]
    risk_level = risk_eval["risk_level"]
    factors = risk_eval["factors"]

    # 4. Generate Explainable AI summary
    explanation = ExplanationAgent.generate_explanation(inc, weather, assets, risk_score, risk_level)

    # 5. Determine recommended action
    plan = PlanningAgent.recommend_action(inc, weather, assets, risk_score, risk_level)

    # 6. Save or update RiskAssessment record
    assessment = db.query(RiskAssessment).filter(RiskAssessment.incident_id == inc.id).first()
    if assessment:
        assessment.total_risk_score = risk_score
        assessment.risk_level = risk_level
        assessment.population_proximity_factor = factors["population_proximity"]
        assessment.wind_risk_factor = factors["wind_risk"]
        assessment.fire_intensity_factor = factors["fire_intensity"]
        assessment.critical_infrastructure_factor = factors["critical_infrastructure"]
        assessment.verification_confidence_factor = factors["verification_confidence"]
        assessment.explanation_text = explanation
        assessment.recommended_action = plan["recommended_action"]
        assessment.recommended_priority = plan["recommended_priority"]
        assessment.assessed_at = now_utc
    else:
        assessment = RiskAssessment(
            incident_id=inc.id,
            total_risk_score=risk_score,
            risk_level=risk_level,
            population_proximity_factor=factors["population_proximity"],
            wind_risk_factor=factors["wind_risk"],
            fire_intensity_factor=factors["fire_intensity"],
            critical_infrastructure_factor=factors["critical_infrastructure"],
            verification_confidence_factor=factors["verification_confidence"],
            explanation_text=explanation,
            recommended_action=plan["recommended_action"],
            recommended_priority=plan["recommended_priority"],
            assessed_at=now_utc
        )
        db.add(assessment)

    # Timeline event
    t_event = IncidentTimelineEvent(
        incident_id=inc.id,
        event_type=EventType.AI_ANALYSIS_COMPLETED.value,
        title="On-Demand AI Analysis Completed",
        description=f"Risk Score: {risk_score:.1f}/100 ({risk_level}). Action: {plan['recommended_action']}.",
        actor_name="Risk & Planning Agent",
        created_at=now_utc
    )
    db.add(t_event)
    db.commit()

    return AIAnalysisResponse(
        incident_code=inc.incident_code,
        risk_score=risk_score,
        risk_level=risk_level,
        factors=RiskFactorsSchema(
            population_proximity=factors["population_proximity"],
            wind_risk=factors["wind_risk"],
            fire_intensity=factors["fire_intensity"],
            critical_infrastructure=factors["critical_infrastructure"],
            verification_confidence=factors["verification_confidence"]
        ),
        explanation=explanation,
        recommended_action=plan["recommended_action"],
        recommended_priority=plan["recommended_priority"],
        assessed_at=now_utc
    )
