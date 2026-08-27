import pytest
from fastapi import status

def test_openapi_schema_available(client):
    resp = client.get("/openapi.json")
    assert resp.status_code == status.HTTP_200_OK
    schema = resp.json()
    assert "paths" in schema
    assert "/api/fires" in schema["paths"]
    assert "/api/fires/latest" in schema["paths"]
    assert "/api/fires/status" in schema["paths"]
    assert "/api/incidents" in schema["paths"]
    assert "/api/incidents/{ident}" in schema["paths"]
    assert "/api/incidents/{ident}/risk" in schema["paths"]
    assert "/api/incidents/{ident}/assets" in schema["paths"]
    assert "/api/incidents/{ident}/timeline" in schema["paths"]
    assert "/api/incidents/{ident}/analyze" in schema["paths"]
    assert "/api/alerts" in schema["paths"]
    assert "/api/incidents/{ident}/approve-alert" in schema["paths"]
    assert "/api/tasks" in schema["paths"]
    assert "/api/tasks/{task_id}/accept" in schema["paths"]
    assert "/api/incidents/{ident}/reports" in schema["paths"]
    assert "/api/reports/{report_id}/verify" in schema["paths"]
    assert "/api/analytics" in schema["paths"]
    assert "/api/auth/login" in schema["paths"]
    assert "/api/health" in schema["paths"]

def test_full_incident_api_contract(client, seeded_demo_incident):
    # GET /api/incidents/FL-0042
    resp = client.get("/api/incidents/FL-0042")
    assert resp.status_code == status.HTTP_200_OK
    inc = resp.json()
    assert inc["id"] == "FL-0042"
    assert "location" in inc
    assert "latitude" in inc["location"]
    assert "satellite" in inc
    assert "weather" in inc
    assert "factors" in inc
    assert "recommended_action" in inc
    assert "explanation" in inc
