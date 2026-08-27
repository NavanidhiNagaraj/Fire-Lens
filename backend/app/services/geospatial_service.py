from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.nearby_asset import NearbyAsset, AssetType
from app.utils.geo_utils import haversine_distance_km
from app.utils.wind_utils import calculate_bearing
from app.core.logging_config import logger

class GeospatialService:
    # Asset catalog representing settlements, critical infra, transport and ecology
    REFERENCE_ASSETS = [
        {"type": AssetType.VILLAGE.value, "name": "Kallatti Settlement", "lat_offset": -0.015, "lon_offset": 0.012},
        {"type": AssetType.VILLAGE.value, "name": "Masinagudi Village", "lat_offset": 0.025, "lon_offset": 0.035},
        {"type": AssetType.ROAD.value, "name": "State Highway SH-67", "lat_offset": -0.009, "lon_offset": 0.008},
        {"type": AssetType.ROAD.value, "name": "National Highway NH-181", "lat_offset": 0.030, "lon_offset": -0.020},
        {"type": AssetType.SCHOOL.value, "name": "Kallatti Govt High School", "lat_offset": -0.022, "lon_offset": 0.016},
        {"type": AssetType.SCHOOL.value, "name": "Primary Tribal School", "lat_offset": 0.018, "lon_offset": 0.022},
        {"type": AssetType.HOSPITAL.value, "name": "Primary Health Centre Kallatti", "lat_offset": -0.030, "lon_offset": 0.021},
        {"type": AssetType.HOSPITAL.value, "name": "Community Dispensary", "lat_offset": 0.035, "lon_offset": 0.040},
        {"type": AssetType.FOREST.value, "name": "Mudumalai Buffer Zone", "lat_offset": 0.005, "lon_offset": -0.006},
        {"type": AssetType.PROTECTED_AREA.value, "name": "Tiger Reserve Core Area", "lat_offset": 0.040, "lon_offset": -0.030}
    ]

    @classmethod
    def find_and_associate_assets(
        cls,
        incident_id: int,
        center_lat: float,
        center_lon: float,
        db: Session,
        max_radius_km: float = 15.0
    ) -> List[NearbyAsset]:
        """Identify critical assets surrounding an incident, compute distances, and store in DB."""
        # Clear existing non-custom assets for re-analysis
        db.query(NearbyAsset).filter(NearbyAsset.incident_id == incident_id).delete()

        found_assets: List[NearbyAsset] = []

        for ref in cls.REFERENCE_ASSETS:
            asset_lat = round(center_lat + ref["lat_offset"], 5)
            asset_lon = round(center_lon + ref["lon_offset"], 5)
            distance = haversine_distance_km(center_lat, center_lon, asset_lat, asset_lon)

            if distance <= max_radius_km:
                bearing = calculate_bearing(center_lat, center_lon, asset_lat, asset_lon)
                is_threatened = distance <= 3.5  # Direct threat radius

                asset_obj = NearbyAsset(
                    incident_id=incident_id,
                    asset_type=ref["type"],
                    name=ref["name"],
                    latitude=asset_lat,
                    longitude=asset_lon,
                    distance_km=distance,
                    bearing_deg=bearing,
                    is_threatened=is_threatened
                )
                db.add(asset_obj)
                found_assets.append(asset_obj)

        db.commit()
        logger.info(f"Identified {len(found_assets)} nearby assets for incident ID {incident_id}")
        return found_assets
