import pytest
from app.utils.geo_utils import haversine_distance_km
from app.utils.wind_utils import calculate_bearing, angular_difference, calculate_wind_risk

def test_haversine_distance():
    # Distance between Kallatti (11.6521, 76.6214) and Kallatti Village (11.6371, 76.6334) ~2.1 km
    dist = haversine_distance_km(11.6521, 76.6214, 11.6371, 76.6334)
    assert 1.9 <= dist <= 2.3

def test_calculate_bearing():
    # Bearing from (0, 0) to (1, 0) is Due North (0 degrees)
    b_north = calculate_bearing(0.0, 0.0, 1.0, 0.0)
    assert b_north == 0.0

    # Bearing from (0, 0) to (0, 1) is Due East (90 degrees)
    b_east = calculate_bearing(0.0, 0.0, 0.0, 1.0)
    assert b_east == 90.0

    # Bearing from (0, 0) to (-1, 0) is Due South (180 degrees)
    b_south = calculate_bearing(0.0, 0.0, -1.0, 0.0)
    assert b_south == 180.0

def test_angular_difference():
    assert angular_difference(10.0, 20.0) == 10.0
    assert angular_difference(350.0, 10.0) == 20.0
    assert angular_difference(0.0, 180.0) == 180.0
    assert angular_difference(45.0, 225.0) == 180.0

def test_wind_risk_toward_village():
    # Fire at (11.6521, 76.6214), Village is at bearing ~141 deg
    # Wind direction 135 deg (blowing right towards village) at 24 km/h
    risk_eval = calculate_wind_risk(
        fire_lat=11.6521,
        fire_lon=76.6214,
        asset_lat=11.6371,
        asset_lon=76.6334,
        wind_speed_kmh=24.0,
        wind_direction_deg=135.0
    )
    assert risk_eval["is_blowing_toward_asset"] is True
    assert risk_eval["wind_risk_score"] > 45.0  # Elevated wind risk

def test_wind_risk_away_from_village():
    # Wind direction 315 deg (blowing directly away from village)
    risk_eval = calculate_wind_risk(
        fire_lat=11.6521,
        fire_lon=76.6214,
        asset_lat=11.6371,
        asset_lon=76.6334,
        wind_speed_kmh=24.0,
        wind_direction_deg=315.0
    )
    assert risk_eval["is_blowing_toward_asset"] is False
    assert risk_eval["wind_risk_score"] == 0.0
