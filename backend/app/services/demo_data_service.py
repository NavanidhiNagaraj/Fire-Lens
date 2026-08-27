import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.fire_detection import FireDetection
from app.models.fire_incident import FireIncident, IncidentStatus, RiskLevel, VerificationStatus
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset, AssetType
from app.models.risk_assessment import RiskAssessment
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.core.logging_config import logger

class DemoDataService:
    @staticmethod
    def seed_demo_scenario(db: Session) -> FireIncident:
        """Seed or return the realistic demonstration scenario FL-0042."""
        existing = db.query(FireIncident).filter(FireIncident.incident_code == "FL-0042").first()
        if existing:
            return existing

        now_utc = datetime.now(timezone.utc)
        acq_time_1 = now_utc - timedelta(minutes=45)
        acq_time_2 = now_utc - timedelta(minutes=75)
        acq_time_3 = now_utc - timedelta(minutes=110)

        # Base coordinate: Nilgiris / Bandipur boundary, India
        base_lat = 11.6521
        base_lon = 76.6214

        incident = FireIncident(
            incident_code="FL-0042",
            center_latitude=base_lat,
            center_longitude=base_lon,
            geometry_geojson=json.dumps({
                "type": "Point",
                "coordinates": [base_lon, base_lat]
            }),
            first_detected_at=acq_time_3,
            last_detected_at=acq_time_1,
            detection_count=3,
            total_frp=142.5,
            risk_score=87.0,
            risk_level=RiskLevel.CRITICAL.value,
            status=IncidentStatus.PENDING_APPROVAL.value,
            verification_status=VerificationStatus.SATELLITE_ONLY.value,
            is_demo=True,
            created_at=acq_time_3,
            updated_at=now_utc
        )
        db.add(incident)
        db.flush()

        # 3 Satellite Detections
        detections = [
            FireDetection(
                latitude=base_lat + 0.002,
                longitude=base_lon + 0.001,
                acq_date=acq_time_1.strftime("%Y-%m-%d"),
                acq_time=acq_time_1.strftime("%H%M"),
                acquisition_timestamp=acq_time_1,
                satellite="NOAA-20",
                instrument="VIIRS",
                confidence="high",
                brightness=348.5,
                bright_t31=299.1,
                frp=52.4,
                scan=0.4,
                track=0.4,
                daynight="D",
                source="VIIRS_NOAA20_NRT",
                is_demo=True,
                fetched_at=now_utc,
                incident_id=incident.id
            ),
            FireDetection(
                latitude=base_lat - 0.001,
                longitude=base_lon + 0.002,
                acq_date=acq_time_2.strftime("%Y-%m-%d"),
                acq_time=acq_time_2.strftime("%H%M"),
                acquisition_timestamp=acq_time_2,
                satellite="NOAA-21",
                instrument="VIIRS",
                confidence="high",
                brightness=342.1,
                bright_t31=298.0,
                frp=46.8,
                scan=0.4,
                track=0.4,
                daynight="D",
                source="VIIRS_NOAA21_NRT",
                is_demo=True,
                fetched_at=now_utc,
                incident_id=incident.id
            ),
            FireDetection(
                latitude=base_lat + 0.001,
                longitude=base_lon - 0.002,
                acq_date=acq_time_3.strftime("%Y-%m-%d"),
                acq_time=acq_time_3.strftime("%H%M"),
                acquisition_timestamp=acq_time_3,
                satellite="Suomi-NPP",
                instrument="VIIRS",
                confidence="high",
                brightness=339.8,
                bright_t31=297.5,
                frp=43.3,
                scan=0.5,
                track=0.5,
                daynight="D",
                source="VIIRS_SNPP_NRT",
                is_demo=True,
                fetched_at=now_utc,
                incident_id=incident.id
            )
        ]
        db.add_all(detections)

        # Weather Record (Wind blowing toward village)
        weather = WeatherRecord(
            incident_id=incident.id,
            temperature=31.0,
            relative_humidity=42.0,
            precipitation=0.0,
            wind_speed=24.0,
            wind_direction=135.0,  # SE wind
            weather_code=1,
            forecast_summary="Dry, warm with gusty south-easterly winds",
            recorded_at=now_utc
        )
        db.add(weather)

        # Nearby Critical Assets (Villages, Hospitals, Schools, Roads, Forest)
        # Village is at bearing ~140 deg, matching wind direction (135 deg)
        assets = [
            NearbyAsset(
                incident_id=incident.id,
                asset_type=AssetType.VILLAGE.value,
                name="Kallatti Village (Pop. ~1,450)",
                latitude=base_lat - 0.015,
                longitude=base_lon + 0.012,
                distance_km=2.1,
                bearing_deg=141.2,
                is_threatened=True
            ),
            NearbyAsset(
                incident_id=incident.id,
                asset_type=AssetType.ROAD.value,
                name="State Highway SH-67",
                latitude=base_lat - 0.009,
                longitude=base_lon + 0.008,
                distance_km=1.4,
                bearing_deg=138.5,
                is_threatened=True
            ),
            NearbyAsset(
                incident_id=incident.id,
                asset_type=AssetType.SCHOOL.value,
                name="Kallatti Govt High School",
                latitude=base_lat - 0.022,
                longitude=base_lon + 0.016,
                distance_km=3.2,
                bearing_deg=144.0,
                is_threatened=True
            ),
            NearbyAsset(
                incident_id=incident.id,
                asset_type=AssetType.HOSPITAL.value,
                name="Primary Health Centre Kallatti",
                latitude=base_lat - 0.030,
                longitude=base_lon + 0.021,
                distance_km=4.3,
                bearing_deg=146.5,
                is_threatened=False
            ),
            NearbyAsset(
                incident_id=incident.id,
                asset_type=AssetType.FOREST.value,
                name="Mudumalai Wildlife Sanctuary Buffer Zone",
                latitude=base_lat + 0.005,
                longitude=base_lon - 0.006,
                distance_km=0.8,
                bearing_deg=310.0,
                is_threatened=True
            )
        ]
        db.add_all(assets)

        # Risk Assessment
        explanation = (
            "Three satellite detections are concentrated in the incident area. "
            "The nearest village (Kallatti Village) is approximately 2.1 km away. "
            "Current wind (24.0 km/h at 135°) is moving directly toward the village. "
            "A high school (3.2 km) and hospital (4.3 km) are located within the potential impact corridor."
        )

        risk_assessment = RiskAssessment(
            incident_id=incident.id,
            total_risk_score=87.0,
            risk_level=RiskLevel.CRITICAL.value,
            population_proximity_factor=28.0,
            wind_risk_factor=23.0,
            fire_intensity_factor=17.0,
            critical_infrastructure_factor=12.0,
            verification_confidence_factor=7.0,
            explanation_text=explanation,
            recommended_action="DISPATCH_VERIFICATION_TEAM",
            recommended_priority="URGENT",
            assessed_at=now_utc
        )
        db.add(risk_assessment)

        # Initial Timeline Events
        timeline = [
            IncidentTimelineEvent(
                incident_id=incident.id,
                event_type=EventType.SATELLITE_DETECTED.value,
                title="Satellite Fire Detections Observed",
                description="3 high-confidence VIIRS thermal anomalies detected by NOAA-20, NOAA-21, and Suomi-NPP.",
                actor_name="NASA FIRMS Ingestion",
                created_at=acq_time_3
            ),
            IncidentTimelineEvent(
                incident_id=incident.id,
                event_type=EventType.INCIDENT_CREATED.value,
                title="Incident FL-0042 Initialized",
                description="Spatial and temporal clustering grouped 3 detections into incident FL-0042.",
                actor_name="Incident Agent",
                created_at=acq_time_2
            ),
            IncidentTimelineEvent(
                incident_id=incident.id,
                event_type=EventType.AI_ANALYSIS_COMPLETED.value,
                title="AI Multi-Factor Risk Assessment Generated",
                description="Critical risk score 87/100 calculated. Wind direction moving fire toward Kallatti Village.",
                actor_name="Risk Agent",
                created_at=now_utc
            )
        ]
        db.add_all(timeline)
        db.commit()
        db.refresh(incident)

        logger.info("Demo scenario FL-0042 seeded successfully")
        return incident
