import pytest
import io
from fastapi import status

def test_submit_field_report_and_verify(client, seeded_demo_incident, test_users):
    # 1. Submit Field Report (Multipart Form with optional photo)
    form_data = {
        "latitude": "11.6450",
        "longitude": "76.6250",
        "description": "Active crown fire observed moving towards eastern road.",
        "fire_visible": "true",
        "smoke_visible": "true",
        "reporter_name": "Ranger Arunkumar",
        "reporter_phone": "+91-9876543210"
    }
    fake_image = io.BytesIO(b"Fake JPEG binary content")
    files = {"photo": ("observation.jpg", fake_image, "image/jpeg")}

    resp_report = client.post(
        "/api/incidents/FL-0042/reports",
        data=form_data,
        files=files
    )
    assert resp_report.status_code == status.HTTP_200_OK
    report_data = resp_report.json()
    assert report_data["incident_code"] == "FL-0042"
    assert report_data["reporter_name"] == "Ranger Arunkumar"
    assert report_data["photo_url"] is not None
    report_id = report_data["id"]

    # 2. NGO/Admin Verifies Field Report
    ngo_headers = test_users["ngo_headers"]
    resp_verify = client.post(
        f"/api/reports/{report_id}/verify",
        json={"status": "VERIFIED", "notes": "Confirmed on ground by Forest Ranger"},
        headers=ngo_headers
    )
    assert resp_verify.status_code == status.HTTP_200_OK
    verify_data = resp_verify.json()["data"]
    assert verify_data["verification_status"] == "VERIFIED"
    assert verify_data["incident_status"] == "COMMUNITY_VERIFIED"

    # 3. Verify Timeline reflects report and verification
    resp_timeline = client.get("/api/incidents/FL-0042/timeline")
    assert resp_timeline.status_code == status.HTTP_200_OK
    events = resp_timeline.json()["events"]
    event_types = [e["event_type"] for e in events]
    assert "FIELD_REPORT_SUBMITTED" in event_types
    assert "COMMUNITY_VERIFIED" in event_types
