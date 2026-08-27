import sys
import os
import io

# Force UTF-8 encoding for stdout on Windows
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app

def run_end_to_end_test():
    print("==================================================")
    print("[*] FIRELENS END-TO-END BACKEND INTEGRATION TEST")
    print("==================================================")
    client = TestClient(app)

    # 1. Health check
    print("\n1. Testing GET /api/health...")
    resp = client.get("/api/health")
    print(f"Status: {resp.status_code}, Response: {resp.json()}")
    assert resp.status_code == 200

    # 2. NASA FIRMS status
    print("\n2. Testing GET /api/fires/status...")
    resp = client.get("/api/fires/status")
    print(f"Status: {resp.status_code}, Response: {resp.json()}")
    assert resp.status_code == 200

    # 3. 3-Hour Fire Detections
    print("\n3. Testing GET /api/fires/latest (3-Hour Window)...")
    resp = client.get("/api/fires/latest")
    print(f"Status: {resp.status_code}, Total Recent Detections: {resp.json()['total']}")
    assert resp.status_code == 200

    # 4. List Incidents
    print("\n4. Testing GET /api/incidents...")
    resp = client.get("/api/incidents")
    print(f"Status: {resp.status_code}, Total Incidents: {resp.json()['total']}")
    assert resp.status_code == 200
    inc_code = resp.json()["incidents"][0]["id"]
    print(f"Selected Incident: {inc_code}")

    # 5. Incident Intelligence Detail
    print(f"\n5. Testing GET /api/incidents/{inc_code}...")
    resp = client.get(f"/api/incidents/{inc_code}")
    inc_data = resp.json()
    print(f"Risk Score: {inc_data['risk_score']}/100 ({inc_data['risk_level']})")
    print(f"Recommended Action: {inc_data['recommended_action']} (Priority: {inc_data['recommended_priority']})")
    print(f"AI Explanation: {inc_data['explanation']}")
    assert resp.status_code == 200

    # 6. Nearby Critical Assets
    print(f"\n6. Testing GET /api/incidents/{inc_code}/assets...")
    resp = client.get(f"/api/incidents/{inc_code}/assets")
    assets_data = resp.json()
    print(f"Total Assets Found: {assets_data['total_assets']}")
    for a in assets_data["assets"][:3]:
        print(f" - [{a['asset_type']}] {a['name']}: {a['distance_km']} km (Threatened: {a['is_threatened']})")
    assert resp.status_code == 200

    # 7. Admin Login
    print("\n7. Testing POST /api/auth/login (Admin)...")
    resp = client.post("/api/auth/login", data={"username": "admin@firelens.org", "password": "adminpassword123"})
    assert resp.status_code == 200
    admin_token = resp.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    print("Admin Authenticated successfully.")

    # 8. Admin Approves Alert
    print(f"\n8. Testing POST /api/incidents/{inc_code}/approve-alert (Admin Authorized)...")
    alert_payload = {
        "alert_level": "CRITICAL",
        "custom_message": "Immediate warning: high-intensity fire front moving toward Kallatti Village.",
        "assign_org": "Nilgiris Rapid Response NGO"
    }
    resp = client.post(f"/api/incidents/{inc_code}/approve-alert", json=alert_payload, headers=admin_headers)
    assert resp.status_code == 200
    alert_data = resp.json()
    print(f"Alert #{alert_data['id']} Issued. Status: {alert_data['status']}, Level: {alert_data['alert_level']}")
    print(f"Recipients Notified: {len(alert_data['recipients'])}")

    # 9. NGO Login
    print("\n9. Testing POST /api/auth/login (NGO)...")
    resp = client.post("/api/auth/login", data={"username": "ngo@firelens.org", "password": "ngopassword123"})
    assert resp.status_code == 200
    ngo_token = resp.json()["access_token"]
    ngo_headers = {"Authorization": f"Bearer {ngo_token}"}
    print("NGO Volunteer Authenticated.")

    # 10. NGO Views & Accepts Tasks
    print("\n10. Testing GET /api/tasks and POST /api/tasks/{id}/accept...")
    resp = client.get("/api/tasks", headers=ngo_headers)
    assert resp.status_code == 200
    tasks = resp.json()["tasks"]
    task_id = tasks[0]["id"]
    print(f"Found Task #{task_id}: '{tasks[0]['title']}'. Accepting task...")

    resp_accept = client.post(f"/api/tasks/{task_id}/accept", json={"notes": "Deploying 4 team members with fire beaters."}, headers=ngo_headers)
    assert resp_accept.status_code == 200
    print(f"Task #{task_id} status updated to: {resp_accept.json()['status']}")

    # 11. Submit Field Report with Image
    print(f"\n11. Testing POST /api/incidents/{inc_code}/reports...")
    form_data = {
        "latitude": "11.6490",
        "longitude": "76.6230",
        "description": "Active ground fire spreading along dry scrub near forest boundary.",
        "fire_visible": "true",
        "smoke_visible": "true",
        "reporter_name": "Field Ranger Senthil"
    }
    fake_photo = io.BytesIO(b"JPEG_MOCK_IMAGE_DATA_FIRELENS")
    files = {"photo": ("fire_front.jpg", fake_photo, "image/jpeg")}
    resp_report = client.post(f"/api/incidents/{inc_code}/reports", data=form_data, files=files)
    assert resp_report.status_code == 200
    report_data = resp_report.json()
    report_id = report_data["id"]
    print(f"Field Report #{report_id} Submitted by {report_data['reporter_name']}. Photo URL: {report_data['photo_url']}")

    # 12. Verify Field Report
    print(f"\n12. Testing POST /api/reports/{report_id}/verify (Verification Agent)...")
    resp_verify = client.post(
        f"/api/reports/{report_id}/verify",
        json={"status": "VERIFIED", "notes": "Ground truth verified by field crew leader."},
        headers=ngo_headers
    )
    assert resp_verify.status_code == 200
    verif_data = resp_verify.json()["data"]
    print(f"Verification completed. Incident status: {verif_data['incident_status']}, New Risk Score: {verif_data['new_risk_score']}/100")

    # 13. Event Timeline
    print(f"\n13. Testing GET /api/incidents/{inc_code}/timeline...")
    resp_timeline = client.get(f"/api/incidents/{inc_code}/timeline")
    assert resp_timeline.status_code == 200
    timeline = resp_timeline.json()["events"]
    print(f"Total Timeline Events Recorded: {len(timeline)}")
    for e in timeline:
        print(f" - [{e['event_type']}] {e['title']} ({e['actor_name']})")

    # 14. Analytics Dashboard
    print("\n14. Testing GET /api/analytics...")
    resp_analytics = client.get("/api/analytics")
    assert resp_analytics.status_code == 200
    analytics = resp_analytics.json()
    print(f"Active Incidents: {analytics['active_incidents']}")
    print(f"Critical Incidents: {analytics['critical_incidents']}")
    print(f"Verified Incidents: {analytics['verified_incidents']}")
    print(f"Alerts Dispatched: {analytics['alerts_sent']}")
    print(f"Response Tasks: {analytics['response_tasks_total']}")

    print("\n==================================================")
    print("[SUCCESS] ALL 14 END-TO-END FLOW CHECKS PASSED PERFECTLY!")
    print("==================================================")

if __name__ == "__main__":
    run_end_to_end_test()
