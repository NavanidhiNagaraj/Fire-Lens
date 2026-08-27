from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.fire_incident import FireIncident, RiskLevel, VerificationStatus, IncidentStatus
from app.models.nearby_asset import NearbyAsset, AssetType
from app.models.weather_record import WeatherRecord
from app.models.risk_assessment import RiskAssessment
from app.models.timeline_event import IncidentTimelineEvent, EventType
from app.utils.wind_utils import calculate_wind_risk
from app.core.logging_config import logger

class RiskAgent:
    @classmethod
    def evaluate_incident(
        cls,
        incident: FireIncident,
        weather: WeatherRecord,
        assets: List[NearbyAsset],
        db: Session
    ) -> Dict[str, Any]:
        """
        Execute multi-factor risk assessment formula:
        Risk = 0.30 * PopProx + 0.25 * WindRisk + 0.20 * FireIntensity + 0.15 * CritInfra + 0.10 * VerifConf
        """
        # 1. Population Proximity (0-100)
        villages = [a for a in assets if a.asset_type == AssetType.VILLAGE.value]
        min_village_dist = min([v.distance_km for v in villages]) if villages else 99.0

        if min_village_dist <= 1.0:
            pop_raw = 100.0
        elif min_village_dist <= 2.5:
            pop_raw = 92.0
        elif min_village_dist <= 4.0:
            pop_raw = 70.0
        elif min_village_dist <= 8.0:
            pop_raw = 40.0
        elif min_village_dist <= 12.0:
            pop_raw = 20.0
        else:
            pop_raw = 5.0

        # 2. Wind Risk (0-100)
        nearest_village = min(villages, key=lambda v: v.distance_km) if villages else None
        if nearest_village:
            wind_eval = calculate_wind_risk(
                fire_lat=incident.center_latitude,
                fire_lon=incident.center_longitude,
                asset_lat=nearest_village.latitude,
                asset_lon=nearest_village.longitude,
                wind_speed_kmh=weather.wind_speed,
                wind_direction_deg=weather.wind_direction
            )
            wind_raw = wind_eval["wind_risk_score"]
        else:
            wind_raw = min(100.0, weather.wind_speed * 1.5)

        # 3. Fire Intensity (0-100)
        total_frp = incident.total_frp or (incident.detection_count * 30.0)
        count = incident.detection_count or 1
        if total_frp >= 120.0 or count >= 5:
            intensity_raw = 88.0
        elif total_frp >= 60.0 or count >= 3:
            intensity_raw = 75.0
        elif total_frp >= 30.0:
            intensity_raw = 50.0
        else:
            intensity_raw = 30.0

        # 4. Critical Infrastructure (0-100)
        hospitals_schools_roads = [
            a for a in assets if a.asset_type in [
                AssetType.HOSPITAL.value,
                AssetType.SCHOOL.value,
                AssetType.ROAD.value,
                AssetType.FOREST.value,
                AssetType.PROTECTED_AREA.value
            ]
        ]
        min_infra_dist = min([a.distance_km for a in hospitals_schools_roads]) if hospitals_schools_roads else 99.0

        if min_infra_dist <= 1.5:
            infra_raw = 85.0
        elif min_infra_dist <= 3.5:
            infra_raw = 75.0
        elif min_infra_dist <= 6.0:
            infra_raw = 50.0
        else:
            infra_raw = 20.0

        # 5. Verification Confidence (0-100)
        v_status = incident.verification_status
        if v_status == VerificationStatus.MANUALLY_VERIFIED.value:
            verif_raw = 100.0
        elif v_status == VerificationStatus.COMMUNITY_VERIFIED.value:
            verif_raw = 85.0
        elif v_status == VerificationStatus.COMMUNITY_REPORTED.value:
            verif_raw = 60.0
        else:  # SATELLITE_ONLY
            verif_raw = 30.0

        # Weighted calculation
        c_pop = round(pop_raw * 0.30, 1)
        c_wind = round(wind_raw * 0.25, 1)
        c_intensity = round(intensity_raw * 0.20, 1)
        c_infra = round(infra_raw * 0.15, 1)
        c_verif = round(verif_raw * 0.10, 1)

        total_score = round(c_pop + c_wind + c_intensity + c_infra + c_verif, 1)
        total_score = min(100.0, max(0.0, total_score))

        # Risk level classification
        if total_score >= 81.0:
            risk_level = RiskLevel.CRITICAL.value
        elif total_score >= 61.0:
            risk_level = RiskLevel.HIGH.value
        elif total_score >= 31.0:
            risk_level = RiskLevel.MEDIUM.value
        else:
            risk_level = RiskLevel.LOW.value

        # Update incident record
        incident.risk_score = total_score
        incident.risk_level = risk_level
        if incident.status == IncidentStatus.NEW.value:
            incident.status = IncidentStatus.AI_ANALYZED.value
        incident.updated_at = datetime.now(timezone.utc)

        db.commit()

        return {
            "risk_score": total_score,
            "risk_level": risk_level,
            "factors": {
                "population_proximity": c_pop,
                "wind_risk": c_wind,
                "fire_intensity": c_intensity,
                "critical_infrastructure": c_infra,
                "verification_confidence": c_verif
            }
        }
