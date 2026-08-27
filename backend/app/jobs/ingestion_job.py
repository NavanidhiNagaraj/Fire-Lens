import asyncio
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.services.firms_service import FIRMSService
from app.services.weather_service import WeatherService
from app.services.geospatial_service import GeospatialService
from app.agents.incident_agent import IncidentAgent
from app.agents.risk_agent import RiskAgent
from app.agents.explanation_agent import ExplanationAgent
from app.agents.planning_agent import PlanningAgent
from app.models.risk_assessment import RiskAssessment
from app.core.logging_config import logger

async def run_fire_data_refresh_cycle():
    """
    Scheduled workflow:
    1. Ingest NASA FIRMS recent detections (with 3-hour priority & duplicate prevention)
    2. Cluster detections into incidents
    3. Run geospatial asset analysis
    4. Fetch real-time weather & wind telemetry
    5. Execute risk engine, AI explanation, and action recommendation
    """
    db: Session = SessionLocal()
    try:
        logger.info("Executing scheduled FireLens refresh cycle...")
        
        # 1. Fetch FIRMS detections
        ingest_res = await FIRMSService.fetch_and_ingest(db)
        logger.info(f"FIRMS fetch completed: {ingest_res.get('status')}")

        # 2. Cluster into incidents
        new_incidents = IncidentAgent.group_unassociated_detections(db)
        if new_incidents:
            logger.info(f"Incident agent clustered {len(new_incidents)} new fire incidents.")

        # 3. Analyze all open incidents
        from app.models.fire_incident import FireIncident, IncidentStatus
        open_incidents = db.query(FireIncident).filter(FireIncident.status != IncidentStatus.RESOLVED.value).all()

        for inc in open_incidents:
            # Nearby assets
            assets = GeospatialService.find_and_associate_assets(
                incident_id=inc.id,
                center_lat=inc.center_latitude,
                center_lon=inc.center_longitude,
                db=db
            )

            # Weather & Wind
            weather = await WeatherService.get_weather(
                lat=inc.center_latitude,
                lon=inc.center_longitude,
                db=db,
                incident_id=inc.id
            )

            # Risk calculation
            risk_eval = RiskAgent.evaluate_incident(inc, weather, assets, db)
            risk_score = risk_eval["risk_score"]
            risk_level = risk_eval["risk_level"]
            factors = risk_eval["factors"]

            # AI Explanation & Action
            explanation = ExplanationAgent.generate_explanation(inc, weather, assets, risk_score, risk_level)
            plan = PlanningAgent.recommend_action(inc, weather, assets, risk_score, risk_level)

            # Store / update risk assessment record
            assessment = db.query(RiskAssessment).filter(RiskAssessment.incident_id == inc.id).first()
            now_utc = datetime.now(timezone.utc)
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

            db.commit()

        logger.info("FireLens automated refresh cycle finished successfully.")
    except Exception as ex:
        logger.error(f"Error during FireLens refresh cycle: {ex}", exc_info=True)
    finally:
        db.close()
