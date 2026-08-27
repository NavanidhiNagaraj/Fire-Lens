import pytest
from app.models.fire_incident import FireIncident, RiskLevel, VerificationStatus
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset, AssetType
from app.agents.explanation_agent import ExplanationAgent
from app.agents.planning_agent import PlanningAgent

def test_explanation_agent_grounded_text():
    inc = FireIncident(
        incident_code="FL-0042",
        center_latitude=11.6521,
        center_longitude=76.6214,
        detection_count=3,
        total_frp=142.5
    )
    weather = WeatherRecord(
        temperature=31.0,
        relative_humidity=42.0,
        wind_speed=24.0,
        wind_direction=135.0
    )
    assets = [
        NearbyAsset(
            asset_type=AssetType.VILLAGE.value,
            name="Kallatti Village",
            latitude=11.6371,
            longitude=76.6334,
            distance_km=2.1,
            bearing_deg=141.2
        ),
        NearbyAsset(
            asset_type=AssetType.HOSPITAL.value,
            name="Primary Health Centre",
            latitude=11.6221,
            longitude=76.6424,
            distance_km=4.3
        )
    ]

    explanation = ExplanationAgent.generate_explanation(inc, weather, assets, 87.0, "CRITICAL")
    assert "3 satellite fire detections" in explanation
    assert "Kallatti Village" in explanation
    assert "2.1 km" in explanation
    assert "24.0 km/h" in explanation
    assert "Primary Health Centre" in explanation

def test_planning_agent_recommendations():
    inc = FireIncident(
        incident_code="FL-0042",
        center_latitude=11.6521,
        center_longitude=76.6214,
        verification_status=VerificationStatus.SATELLITE_ONLY.value
    )
    weather = WeatherRecord(wind_speed=24.0, wind_direction=135.0, temperature=31.0, relative_humidity=42.0)
    assets = [NearbyAsset(asset_type=AssetType.VILLAGE.value, name="Kallatti", latitude=11.63, longitude=76.63, distance_km=2.1)]

    # Critical satellite-only incident recommends urgent verification team dispatch
    rec = PlanningAgent.recommend_action(inc, weather, assets, 87.0, "CRITICAL")
    assert rec["recommended_action"] == "DISPATCH_VERIFICATION_TEAM"
    assert rec["recommended_priority"] in ["URGENT", "CRITICAL"]

    # Low risk incident recommends monitor
    rec_low = PlanningAgent.recommend_action(inc, weather, assets, 20.0, "LOW")
    assert rec_low["recommended_action"] == "MONITOR"
    assert rec_low["recommended_priority"] == "LOW"
