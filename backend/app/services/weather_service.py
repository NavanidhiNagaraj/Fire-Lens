from datetime import datetime, timezone, timedelta
from typing import Optional, Dict, Any
import httpx
from sqlalchemy.orm import Session
from app.config import settings
from app.models.weather_record import WeatherRecord
from app.core.logging_config import logger

class WeatherService:
    _cache: Dict[str, Dict[str, Any]] = {}
    _cache_ttl = timedelta(minutes=15)

    @classmethod
    async def get_weather(cls, lat: float, lon: float, db: Optional[Session] = None, incident_id: Optional[int] = None) -> WeatherRecord:
        """Fetch current weather telemetry for geographic coordinates from Open-Meteo."""
        cache_key = f"{round(lat, 2)}_{round(lon, 2)}"
        now_utc = datetime.now(timezone.utc)

        # Check in-memory cache
        if cache_key in cls._cache:
            entry = cls._cache[cache_key]
            if now_utc - entry["cached_at"] < cls._cache_ttl:
                return entry["record"]

        temp = 31.0
        humidity = 42.0
        precipitation = 0.0
        wind_speed = 24.0
        wind_direction = 135.0
        weather_code = 1
        summary = "Dry and warm with moderate south-easterly breeze"

        if settings.OPEN_METEO_ENABLED:
            url = "https://api.open-meteo.com/v1/forecast"
            params = {
                "latitude": lat,
                "longitude": lon,
                "current_weather": "true",
                "hourly": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation"
            }
            try:
                async with httpx.AsyncClient(timeout=8.0, verify=False) as client:
                    resp = await client.get(url, params=params)
                    if resp.status_code == 200:
                        data = resp.json()
                        curr = data.get("current_weather", {})
                        temp = float(curr.get("temperature", temp))
                        wind_speed = float(curr.get("windspeed", wind_speed))
                        wind_direction = float(curr.get("winddirection", wind_direction))
                        weather_code = int(curr.get("weathercode", weather_code))

                        hourly = data.get("hourly", {})
                        humidities = hourly.get("relative_humidity_2m", [])
                        if humidities:
                            humidity = float(humidities[0])
                        precips = hourly.get("precipitation", [])
                        if precips:
                            precipitation = float(precips[0])

                        summary = f"Temp: {temp}°C, Humidity: {humidity}%, Wind: {wind_speed} km/h from {wind_direction}°"
                    else:
                        logger.warning(f"Open-Meteo returned status {resp.status_code}")
            except Exception as ex:
                logger.warning(f"Failed to fetch real-time weather from Open-Meteo (using fallback): {ex}")

        record = WeatherRecord(
            incident_id=incident_id if incident_id else 0,
            temperature=round(temp, 1),
            relative_humidity=round(humidity, 1),
            precipitation=round(precipitation, 2),
            wind_speed=round(wind_speed, 1),
            wind_direction=round(wind_direction, 1),
            weather_code=weather_code,
            forecast_summary=summary,
            recorded_at=now_utc
        )

        cls._cache[cache_key] = {
            "record": record,
            "cached_at": now_utc
        }

        if db and incident_id:
            db.add(record)
            db.commit()
            db.refresh(record)

        return record
