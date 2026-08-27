import pytest
from datetime import datetime, timedelta, timezone
from app.models.fire_detection import FireDetection
from app.models.fire_incident import FireIncident
from app.agents.incident_agent import IncidentAgent

def test_incident_agent_clusters_nearby_detections(db):
    now_utc = datetime.now(timezone.utc)
    
    # 3 detections located within ~1km of each other within 1 hour
    d1 = FireDetection(
        latitude=11.6500, longitude=76.6200,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time="1400",
        acquisition_timestamp=now_utc - timedelta(minutes=45),
        satellite="NOAA-20", instrument="VIIRS", confidence="high",
        frp=35.0, source="VIIRS_NOAA20_NRT", fetched_at=now_utc
    )
    d2 = FireDetection(
        latitude=11.6520, longitude=76.6210,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time="1410",
        acquisition_timestamp=now_utc - timedelta(minutes=35),
        satellite="NOAA-21", instrument="VIIRS", confidence="high",
        frp=42.0, source="VIIRS_NOAA21_NRT", fetched_at=now_utc
    )
    d3 = FireDetection(
        latitude=11.6510, longitude=76.6190,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time="1420",
        acquisition_timestamp=now_utc - timedelta(minutes=25),
        satellite="Suomi-NPP", instrument="VIIRS", confidence="high",
        frp=28.0, source="VIIRS_SNPP_NRT", fetched_at=now_utc
    )
    db.add_all([d1, d2, d3])
    db.commit()

    created_incidents = IncidentAgent.group_unassociated_detections(db)
    assert len(created_incidents) == 1
    inc = created_incidents[0]
    assert inc.detection_count == 3
    assert inc.total_frp == 105.0
    assert 11.649 < inc.center_latitude < 11.655
    assert 76.618 < inc.center_longitude < 76.623

def test_incident_agent_separates_distant_detections(db):
    now_utc = datetime.now(timezone.utc)
    
    # 2 detections located 50km apart
    d1 = FireDetection(
        latitude=11.6500, longitude=76.6200,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time="1400",
        acquisition_timestamp=now_utc,
        satellite="NOAA-20", instrument="VIIRS",
        source="VIIRS_NOAA20_NRT", fetched_at=now_utc
    )
    d2 = FireDetection(
        latitude=12.2000, longitude=76.9000,
        acq_date=now_utc.strftime("%Y-%m-%d"), acq_time="1400",
        acquisition_timestamp=now_utc,
        satellite="NOAA-21", instrument="VIIRS",
        source="VIIRS_NOAA21_NRT", fetched_at=now_utc
    )
    db.add_all([d1, d2])
    db.commit()

    created_incidents = IncidentAgent.group_unassociated_detections(db)
    assert len(created_incidents) == 2
