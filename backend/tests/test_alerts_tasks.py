import pytest
from fastapi import status

def test_admin_approve_alert_and_create_tasks(client, seeded_demo_incident, test_users):
    admin_headers = test_users["admin_headers"]
    
    # 1. Admin Approves Alert
    payload = {
        "alert_level": "CRITICAL",
        "custom_message": "Immediate evacuation warning for Kallatti perimeter.",
        "assign_org": "Nilgiris Rapid Response NGO"
    }
    resp = client.post("/api/incidents/FL-0042/approve-alert", json=payload, headers=admin_headers)
    assert resp.status_code == status.HTTP_200_OK
    data = resp.json()
    assert data["incident_code"] == "FL-0042"
    assert data["alert_level"] == "CRITICAL"
    assert data["status"] == "SENT"
    assert len(data["recipients"]) > 0

    # 2. NGO Views Response Tasks
    ngo_headers = test_users["ngo_headers"]
    resp_tasks = client.get("/api/tasks", headers=ngo_headers)
    assert resp_tasks.status_code == status.HTTP_200_OK
    tasks_data = resp_tasks.json()
    assert tasks_data["total"] >= 1
    task_id = tasks_data["tasks"][0]["id"]

    # 3. NGO Accepts Task
    resp_accept = client.post(f"/api/tasks/{task_id}/accept", json={"notes": "Team en route to Kallatti"}, headers=ngo_headers)
    assert resp_accept.status_code == status.HTTP_200_OK
    assert resp_accept.json()["status"] == "ACCEPTED"
    assert resp_accept.json()["notes"] == "Team en route to Kallatti"

def test_community_cannot_approve_alert(client, seeded_demo_incident, test_users):
    comm_headers = test_users["community_headers"]
    payload = {"alert_level": "CRITICAL"}
    resp = client.post("/api/incidents/FL-0042/approve-alert", json=payload, headers=comm_headers)
    assert resp.status_code == status.HTTP_403_FORBIDDEN
