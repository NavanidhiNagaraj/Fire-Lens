import pytest
from datetime import datetime, timezone
from app.models.fire_incident import FireIncident, RiskLevel, VerificationStatus
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset, AssetType
from app.agents.risk_agent import RiskAgent

def test_risk_agent_formula_and_breakdown(db):
    now_utc = datetime.now(timezone.utc)
    inc = FireIncident(
        incident_code="FL-TEST-01",
        center_latitude=11.6521,
        center_longitude=76.6214,
        first_detected_at=now_utc,
        last_detected_at=now_utc,
        detection_count=3,
        total_frp=140.0,
        verification_status=VerificationStatus.SATELLITE_ONLY.value
    )
    db.add(inc)
    db.flush()

    weather = WeatherRecord(
        incident_id=inc.id,
        temperature=31.0,
        relative_humidity=42.0,
        wind_speed=24.0,
        wind_direction=135.0,
        recorded_at=now_utc
    )

    assets = [
        NearbyAsset(
            incident_id=inc.id,
            asset_type=AssetType.VILLAGE.value,
            name="Kallatti Village",
            latitude=11.6371,
            longitude=76.6334,
            distance_km=2.1,
            bearing_deg=141.2
        ),
        NearbyAsset(
            incident_id=inc.id,
            asset_type=AssetType.HOSPITAL.value,
            name="Health Centre",
            latitude=11.6221,
            longitude=76.6424,
            distance_km=4.3
        )
    ]

    result = RiskAgent.evaluate_incident(inc, weather, assets, db)
    assert "risk_score" in result
    assert "risk_level" in result
    assert "factors" in result
    
    factors = result["factors"]
    assert factors["population_proximity"] > 0
    assert factors["wind_risk"] > 0
    assert factors["fire_intensity"] > 0
    assert factors["critical_infrastructure"] > 0
    assert factors["verification_confidence"] > 0

    # Risk level classification check
    if result["risk_score"] >= 81.0:
        assert result["risk_level"] == "CRITICAL"
    elif result["risk_score"] >= 61.0:
        assert result["risk_level"] == "HIGH"
