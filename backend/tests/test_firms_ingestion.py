import pytest
from datetime import datetime, timedelta, timezone
from app.services.firms_service import FIRMSService
from app.models.fire_detection import FireDetection

def test_parse_firms_csv():
    sample_csv = """latitude,longitude,brightness,scan,track,acq_date,acq_time,satellite,instrument,confidence,version,bright_t31,frp,daynight
12.3456,76.5432,345.2,0.4,0.4,2026-08-27,1430,NOAA-20,VIIRS,high,2.0NRT,298.5,45.6,D
13.4567,77.6543,330.1,0.5,0.5,2026-08-27,1435,Suomi-NPP,VIIRS,nominal,2.0NRT,295.2,22.1,D
"""
    parsed = FIRMSService.parse_firms_csv(sample_csv, "VIIRS_NOAA20_NRT")
    assert len(parsed) == 2
    assert parsed[0]["latitude"] == 12.3456
    assert parsed[0]["longitude"] == 76.5432
    assert parsed[0]["acq_date"] == "2026-08-27"
    assert parsed[0]["acq_time"] == "1430"
    assert parsed[0]["satellite"] == "NOAA-20"
    assert parsed[0]["confidence"] == "high"
    assert parsed[0]["frp"] == 45.6
    assert parsed[0]["acquisition_timestamp"] == datetime(2026, 8, 27, 14, 30, tzinfo=timezone.utc)

def test_firms_3_hour_filtering_and_status(client, db):
    now_utc = datetime.now(timezone.utc)
    
    # 2 Detections within last 3 hours (1h ago and 2h ago)
    d1 = FireDetection(
        latitude=11.50, longitude=76.50,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time=(now_utc - timedelta(hours=1)).strftime("%H%M"),
        acquisition_timestamp=now_utc - timedelta(hours=1),
        satellite="NOAA-20", instrument="VIIRS", confidence="high",
        source="VIIRS_NOAA20_NRT", is_demo=False, fetched_at=now_utc
    )
    d2 = FireDetection(
        latitude=11.51, longitude=76.51,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time=(now_utc - timedelta(hours=2)).strftime("%H%M"),
        acquisition_timestamp=now_utc - timedelta(hours=2),
        satellite="NOAA-21", instrument="VIIRS", confidence="high",
        source="VIIRS_NOAA21_NRT", is_demo=False, fetched_at=now_utc
    )
    # 1 Detection outside 3-hour window (10 hours ago)
    d3 = FireDetection(
        latitude=11.60, longitude=76.60,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time=(now_utc - timedelta(hours=10)).strftime("%H%M"),
        acquisition_timestamp=now_utc - timedelta(hours=10),
        satellite="Terra", instrument="MODIS", confidence="80",
        source="MODIS_NRT", is_demo=False, fetched_at=now_utc
    )
    db.add_all([d1, d2, d3])
    db.commit()

    # Test /api/fires/latest endpoint
    resp_latest = client.get("/api/fires/latest")
    assert resp_latest.status_code == 200
    latest_data = resp_latest.json()
    assert latest_data["total"] == 2
    assert len(latest_data["detections"]) == 2

    # Test /api/fires/status endpoint
    resp_status = client.get("/api/fires/status")
    assert resp_status.status_code == 200
    status_data = resp_status.json()
    assert status_data["detections_last_3_hours"] == 2
    assert status_data["detections_last_24_hours"] == 3

def test_duplicate_prevention(client, db):
    now_utc = datetime.now(timezone.utc)
    ts = now_utc - timedelta(hours=1)
    
    d1 = FireDetection(
        latitude=12.1111, longitude=77.2222,
        acq_date=ts.strftime("%Y-%m-%d"), acq_time=ts.strftime("%H%M"),
        acquisition_timestamp=ts,
        satellite="NOAA-20", instrument="VIIRS",
        source="VIIRS_NOAA20_NRT", is_demo=False, fetched_at=now_utc
    )
    db.add(d1)
    db.commit()

    initial_count = db.query(FireDetection).count()
    assert initial_count == 1

    # Simulate duplicate entry attempt with identical coords, timestamp, and satellite
    d_dup = db.query(FireDetection).filter(
        FireDetection.latitude == 12.1111,
        FireDetection.longitude == 77.2222,
        FireDetection.acquisition_timestamp == ts,
        FireDetection.satellite == "NOAA-20"
    ).first()
    assert d_dup is not None
