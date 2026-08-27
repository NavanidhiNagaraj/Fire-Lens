import math
from typing import List, Tuple, Dict, Any

EARTH_RADIUS_KM = 6371.0088

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance between two points in kilometers."""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(EARTH_RADIUS_KM * c, 2)

def calculate_centroid(coordinates: List[Tuple[float, float]]) -> Tuple[float, float]:
    """Calculate geographic centroid (average lat, lon) from a list of coordinates."""
    if not coordinates:
        return 0.0, 0.0
    avg_lat = sum(c[0] for c in coordinates) / len(coordinates)
    avg_lon = sum(c[1] for c in coordinates) / len(coordinates)
    return round(avg_lat, 5), round(avg_lon, 5)

def parse_bbox_string(bbox_str: str) -> Tuple[float, float, float, float]:
    """Parse bbox string format: min_lon,min_lat,max_lon,max_lat"""
    parts = [float(p.strip()) for p in bbox_str.split(",")]
    if len(parts) != 4:
        raise ValueError("Bounding box must contain exactly 4 coordinates (min_lon,min_lat,max_lon,max_lat)")
    return parts[0], parts[1], parts[2], parts[3]

def is_point_in_bbox(lat: float, lon: float, min_lon: float, min_lat: float, max_lon: float, max_lat: float) -> bool:
    return min_lat <= lat <= max_lat and min_lon <= lon <= max_lon
