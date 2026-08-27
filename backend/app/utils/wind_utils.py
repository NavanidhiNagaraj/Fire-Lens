import math
from typing import Dict, Any

def calculate_bearing(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate forward azimuth / compass bearing in degrees (0 to 360)
    from point 1 (fire) to point 2 (asset).
    """
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_lambda = math.radians(lon2 - lon1)

    y = math.sin(delta_lambda) * math.cos(phi2)
    x = math.cos(phi1) * math.sin(phi2) - math.sin(phi1) * math.cos(phi2) * math.cos(delta_lambda)
    
    bearing_rad = math.atan2(y, x)
    bearing_deg = (math.degrees(bearing_rad) + 360.0) % 360.0
    return round(bearing_deg, 1)

def angular_difference(angle1: float, angle2: float) -> float:
    """Calculate smallest difference between two angles in degrees (0 to 180)."""
    diff = abs(angle1 - angle2) % 360.0
    if diff > 180.0:
        diff = 360.0 - diff
    return round(diff, 1)

def calculate_wind_risk(
    fire_lat: float,
    fire_lon: float,
    asset_lat: float,
    asset_lon: float,
    wind_speed_kmh: float,
    wind_direction_deg: float
) -> Dict[str, Any]:
    """
    Calculate wind risk score (0-100) based on wind speed and whether
    the wind vector is blowing the fire toward the asset.
    """
    bearing_to_asset = calculate_bearing(fire_lat, fire_lon, asset_lat, asset_lon)
    angle_diff = angular_difference(wind_direction_deg, bearing_to_asset)
    
    # Alignment factor: 1.0 if angle_diff == 0 (direct hit), 0.0 if angle_diff >= 90 deg
    if angle_diff <= 90.0:
        alignment_factor = math.cos(math.radians(angle_diff))
        is_blowing_toward_asset = True
    else:
        alignment_factor = 0.0
        is_blowing_toward_asset = False

    # Speed factor: 0 at 0 km/h, 50 at 22.5 km/h, 100 at >= 45 km/h
    speed_factor = min(1.0, max(0.0, wind_speed_kmh / 45.0))
    
    # Wind risk score normalized 0 to 100
    wind_risk_score = round(alignment_factor * speed_factor * 100.0, 1)
    
    return {
        "wind_risk_score": wind_risk_score,
        "is_blowing_toward_asset": is_blowing_toward_asset,
        "bearing_to_asset": bearing_to_asset,
        "wind_direction_deg": wind_direction_deg,
        "wind_speed_kmh": wind_speed_kmh,
        "angular_difference_deg": angle_diff
    }
