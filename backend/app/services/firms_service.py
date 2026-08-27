import csv
import io
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any, Optional, Tuple
import httpx
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.config import settings
from app.models.fire_detection import FireDetection
from app.services.demo_data_service import DemoDataService
from app.core.logging_config import logger

class FIRMSService:
    _last_fetch_time: Optional[datetime] = None
    _last_fetch_status: str = "initialized"
    _current_mode: str = settings.FIRE_DATA_MODE

    @classmethod
    def get_status(cls, db: Session) -> Dict[str, Any]:
        """Return the current NASA FIRMS data ingestion status and telemetry."""
        now_utc = datetime.now(timezone.utc)
        three_hours_ago = now_utc - timedelta(hours=settings.FIRE_LOOKBACK_HOURS)
        twenty_four_hours_ago = now_utc - timedelta(hours=24)

        # Count in database
        count_3h = db.query(FireDetection).filter(FireDetection.acquisition_timestamp >= three_hours_ago).count()
        count_24h = db.query(FireDetection).filter(FireDetection.acquisition_timestamp >= twenty_four_hours_ago).count()
        
        latest_detection_record = db.query(FireDetection).order_by(FireDetection.acquisition_timestamp.desc()).first()
        latest_detection_time = latest_detection_record.acquisition_timestamp if latest_detection_record else None

        active_mode = "demo" if (cls._current_mode == "demo" or not settings.NASA_FIRMS_MAP_KEY) else "live"
        source_name = "NASA FIRMS (VIIRS/MODIS)" if active_mode == "live" else "FireLens Demo Dataset"

        return {
            "source": source_name,
            "mode": active_mode,
            "last_fetch": cls._last_fetch_time or now_utc,
            "latest_detection": latest_detection_time,
            "detections_last_3_hours": count_3h,
            "detections_last_24_hours": count_24h
        }

    @classmethod
    async def fetch_and_ingest(cls, db: Session, lookback_days: int = 1) -> Dict[str, Any]:
        """
        Fetch latest fire detections from NASA FIRMS Area API, parse, deduplicate,
        and ingest into the database. Falls back to Demo mode if configured or on failure in auto mode.
        """
        mode = settings.FIRE_DATA_MODE.lower()
        cls._last_fetch_time = datetime.now(timezone.utc)

        if mode == "demo" or (mode == "auto" and not settings.NASA_FIRMS_MAP_KEY):
            logger.info("Using Demo mode for fire data ingestion")
            cls._current_mode = "demo"
            DemoDataService.seed_demo_scenario(db)
            return {
                "status": "success",
                "mode": "demo",
                "source": "FireLens Demo Dataset",
                "retrieved": 3,
                "inserted": 0,
                "duplicates": 3,
                "message": "Demo scenario active"
            }

        # Live / Auto mode with MAP_KEY
        sources = ["VIIRS_NOAA20_NRT", "VIIRS_NOAA21_NRT", "VIIRS_SNPP_NRT"]
        bbox = settings.FIRE_BBOX
        map_key = settings.NASA_FIRMS_MAP_KEY

        total_retrieved = 0
        total_inserted = 0
        total_duplicates = 0
        all_detections_data: List[Dict[str, Any]] = []
        errors: List[str] = []

        async with httpx.AsyncClient(timeout=12.0) as client:
            for src in sources:
                url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{map_key}/{src}/{bbox}/{lookback_days}"
                try:
                    resp = await client.get(url)
                    if resp.status_code == 200:
                        content = resp.text
                        if "Invalid MAP_KEY" in content or "Error" in content:
                            errors.append(f"{src}: {content.strip()}")
                            continue
                        parsed = cls.parse_firms_csv(content, src)
                        all_detections_data.extend(parsed)
                        total_retrieved += len(parsed)
                    else:
                        errors.append(f"{src}: HTTP {resp.status_code}")
                except Exception as e:
                    errors.append(f"{src}: {str(e)}")

        if not all_detections_data and errors:
            logger.warning(f"NASA FIRMS API fetch failed: {errors}")
            if mode == "auto":
                logger.info("Auto-fallback to demo dataset due to FIRMS API failure")
                cls._current_mode = "demo"
                DemoDataService.seed_demo_scenario(db)
                return {
                    "status": "success",
                    "mode": "demo",
                    "source": "FireLens Demo Dataset",
                    "fallback_reason": errors[0] if errors else "API Error",
                    "retrieved": 3,
                    "inserted": 0,
                    "duplicates": 3
                }
            elif mode == "live":
                cls._current_mode = "live"
                raise RuntimeError(f"NASA FIRMS live fetch failed: {errors}")

        cls._current_mode = "live"

        # Idempotent database insertion
        now_utc = datetime.now(timezone.utc)
        for d in all_detections_data:
            # Check duplicate by rounded coords, timestamp, and satellite
            existing = db.query(FireDetection).filter(
                func.round(FireDetection.latitude, 4) == round(d["latitude"], 4),
                func.round(FireDetection.longitude, 4) == round(d["longitude"], 4),
                FireDetection.acquisition_timestamp == d["acquisition_timestamp"],
                FireDetection.satellite == d["satellite"]
            ).first()

            if existing:
                total_duplicates += 1
                continue

            detection_obj = FireDetection(
                latitude=d["latitude"],
                longitude=d["longitude"],
                acq_date=d["acq_date"],
                acq_time=d["acq_time"],
                acquisition_timestamp=d["acquisition_timestamp"],
                satellite=d["satellite"],
                instrument=d["instrument"],
                confidence=d.get("confidence"),
                brightness=d.get("brightness"),
                bright_t31=d.get("bright_t31"),
                frp=d.get("frp"),
                scan=d.get("scan"),
                track=d.get("track"),
                daynight=d.get("daynight"),
                source=d["source"],
                is_demo=False,
                fetched_at=now_utc
            )
            db.add(detection_obj)
            total_inserted += 1

        db.commit()

        logger.info(
            f"FIRMS Ingestion Completed: retrieved={total_retrieved}, inserted={total_inserted}, duplicates={total_duplicates}"
        )

        return {
            "status": "success",
            "mode": "live",
            "source": "NASA FIRMS",
            "retrieved": total_retrieved,
            "inserted": total_inserted,
            "duplicates": total_duplicates,
            "errors": errors
        }

    @staticmethod
    def parse_firms_csv(csv_text: str, source_name: str) -> List[Dict[str, Any]]:
        """Parse raw NASA FIRMS CSV output into structured detection dictionaries."""
        detections = []
        if not csv_text or not csv_text.strip():
            return detections

        reader = csv.DictReader(io.StringIO(csv_text))
        for row in reader:
            try:
                lat = float(row.get("latitude", 0.0))
                lon = float(row.get("longitude", 0.0))
                acq_date_str = row.get("acq_date", "").strip()
                acq_time_str = row.get("acq_time", "").strip().zfill(4)

                if not acq_date_str or not acq_time_str:
                    continue

                # Parse date + time into UTC timestamp
                year, month, day = map(int, acq_date_str.split("-"))
                hour = int(acq_time_str[:2])
                minute = int(acq_time_str[2:])
                acq_timestamp = datetime(year, month, day, hour, minute, tzinfo=timezone.utc)

                brightness = float(row.get("brightness") or row.get("bright_ti4") or 0.0) if (row.get("brightness") or row.get("bright_ti4")) else None
                bright_t31 = float(row.get("bright_t31") or row.get("bright_ti5") or 0.0) if (row.get("bright_t31") or row.get("bright_ti5")) else None
                frp = float(row.get("frp") or 0.0) if row.get("frp") else None
                scan = float(row.get("scan") or 0.0) if row.get("scan") else None
                track = float(row.get("track") or 0.0) if row.get("track") else None

                detections.append({
                    "latitude": lat,
                    "longitude": lon,
                    "acq_date": acq_date_str,
                    "acq_time": acq_time_str,
                    "acquisition_timestamp": acq_timestamp,
                    "satellite": row.get("satellite", "Unknown"),
                    "instrument": row.get("instrument", "VIIRS"),
                    "confidence": row.get("confidence", "nominal"),
                    "brightness": brightness,
                    "bright_t31": bright_t31,
                    "frp": frp,
                    "scan": scan,
                    "track": track,
                    "daynight": row.get("daynight", "D"),
                    "source": source_name
                })
            except Exception as ex:
                logger.debug(f"Row parsing error in FIRMS CSV: {ex}")
                continue

        return detections
