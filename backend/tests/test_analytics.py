import pytest
from fastapi import status

def test_analytics_summary_endpoint(client, seeded_demo_incident):
    resp = client.get("/api/analytics")
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert "active_incidents" in data
    assert "critical_incidents" in data
    assert "incidents_by_risk" in data
    assert "detections_over_time" in data
    assert data["active_incidents"] >= 1
