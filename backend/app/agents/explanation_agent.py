from typing import List, Optional
from app.models.fire_incident import FireIncident
from app.models.weather_record import WeatherRecord
from app.models.nearby_asset import NearbyAsset, AssetType
from app.utils.wind_utils import calculate_bearing, angular_difference
from app.config import settings

class ExplanationAgent:
    @classmethod
    def generate_explanation(
        cls,
        incident: FireIncident,
        weather: WeatherRecord,
        assets: List[NearbyAsset],
        risk_score: float,
        risk_level: str
    ) -> str:
        """
        Generate deterministic, evidence-based AI explanation detailing
        why the incident received its specific risk score.
        """
        villages = [a for a in assets if a.asset_type == AssetType.VILLAGE.value]
        hospitals = [a for a in assets if a.asset_type == AssetType.HOSPITAL.value]
        schools = [a for a in assets if a.asset_type == AssetType.SCHOOL.value]
        roads = [a for a in assets if a.asset_type == AssetType.ROAD.value]
        forests = [a for a in assets if a.asset_type in [AssetType.FOREST.value, AssetType.PROTECTED_AREA.value]]

        sentences = []

        # 1. Detection count & intensity
        count = incident.detection_count or 1
        frp_str = f" with total FRP of {incident.total_frp:.1f} MW" if incident.total_frp else ""
        sentences.append(f"{count} satellite fire detection{'s are' if count > 1 else ' is'} concentrated in the incident area{frp_str}.")

        # 2. Nearest village & wind direction
        if villages:
            nearest_village = min(villages, key=lambda v: v.distance_km)
            bearing = calculate_bearing(
                incident.center_latitude,
                incident.center_longitude,
                nearest_village.latitude,
                nearest_village.longitude
            )
            diff = angular_difference(weather.wind_direction, bearing)
            wind_desc = f"moving directly toward the village (alignment angle {diff:.1f}°)" if diff <= 45.0 else f"blowing at bearing {weather.wind_direction:.1f}°"
            sentences.append(
                f"The nearest village ({nearest_village.name}) is approximately {nearest_village.distance_km:.1f} km away. "
                f"Current wind ({weather.wind_speed:.1f} km/h) is {wind_desc}."
            )
        else:
            sentences.append(f"Current local wind speed is {weather.wind_speed:.1f} km/h with humidity at {weather.relative_humidity:.1f}%.")

        # 3. Critical infrastructure
        infra_items = []
        if schools:
            nearest_school = min(schools, key=lambda s: s.distance_km)
            infra_items.append(f"{nearest_school.name} ({nearest_school.distance_km:.1f} km)")
        if hospitals:
            nearest_hosp = min(hospitals, key=lambda h: h.distance_km)
            infra_items.append(f"{nearest_hosp.name} ({nearest_hosp.distance_km:.1f} km)")
        if roads:
            nearest_road = min(roads, key=lambda r: r.distance_km)
            infra_items.append(f"{nearest_road.name} ({nearest_road.distance_km:.1f} km)")

        if infra_items:
            sentences.append(f"Critical infrastructure in the perimeter includes: {', '.join(infra_items)}.")

        if forests:
            nearest_forest = min(forests, key=lambda f: f.distance_km)
            sentences.append(f"Ecological zone: {nearest_forest.name} is {nearest_forest.distance_km:.1f} km from active fire front.")

        return " ".join(sentences)
