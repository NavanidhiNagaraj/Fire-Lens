from typing import Dict, Any, List
from app.models.fire_incident import FireIncident, RiskLevel, VerificationStatus
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset, AssetType

class PlanningAgent:
    @classmethod
    def recommend_action(
        cls,
        incident: FireIncident,
        weather: WeatherRecord,
        assets: List[NearbyAsset],
        risk_score: float,
        risk_level: str
    ) -> Dict[str, str]:
        """
        Determine recommended operational action and priority grounded in incident data.
        Possible actions:
        - MONITOR
        - VERIFY
        - DISPATCH_VERIFICATION_TEAM
        - ALERT_RESPONSE_TEAM
        - ESCALATE_TO_AUTHORITY
        """
        villages = [a for a in assets if a.asset_type == AssetType.VILLAGE.value]
        min_village_dist = min([v.distance_km for v in villages]) if villages else 99.0
        is_verified = incident.verification_status in [
            VerificationStatus.COMMUNITY_VERIFIED.value,
            VerificationStatus.MANUALLY_VERIFIED.value
        ]

        if risk_level == RiskLevel.CRITICAL.value:
            if is_verified:
                action = "ALERT_RESPONSE_TEAM"
                priority = "CRITICAL"
                reason = f"Verified critical wildfire threatening populated areas ({min_village_dist:.1f} km) under high wind speeds."
            else:
                action = "DISPATCH_VERIFICATION_TEAM"
                priority = "URGENT"
                reason = f"Fire is within {min_village_dist:.1f} km of a populated settlement with high wind risk. Urgent on-ground verification required."
        elif risk_level == RiskLevel.HIGH.value:
            action = "DISPATCH_VERIFICATION_TEAM"
            priority = "HIGH"
            reason = "Elevated thermal activity detected near sensitive assets. Ground truth confirmation required."
        elif risk_level == RiskLevel.MEDIUM.value:
            action = "VERIFY"
            priority = "MEDIUM"
            reason = "Moderate risk index. Community and automated forest sensor verification recommended."
        else:
            action = "MONITOR"
            priority = "LOW"
            reason = "Low immediate threat to infrastructure and settlements. Continue passive satellite monitoring."

        return {
            "recommended_action": action,
            "recommended_priority": priority,
            "reason": reason
        }
