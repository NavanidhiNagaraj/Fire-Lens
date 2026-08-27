from typing import Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class WeatherSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    temperature: float
    humidity: float
    precipitation: float = 0.0
    wind_speed: float
    wind_direction: float
    weather_code: Optional[int] = None
    forecast_summary: Optional[str] = None
    recorded_at: Optional[datetime] = None

class WindAnalysisSchema(BaseModel):
    wind_speed_kmh: float
    wind_direction_deg: float
    bearing_to_nearest_village: Optional[float] = None
    angular_difference_deg: Optional[float] = None
    is_blowing_toward_village: bool = False
    wind_risk_score: float = 0.0
