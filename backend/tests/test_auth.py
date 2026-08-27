import pytest
from fastapi import status

def test_register_user_success(client):
    payload = {
        "email": "new_responder@firelens.org",
        "password": "securepassword123",
        "full_name": "New Forest Ranger",
        "role": "COMMUNITY",
        "organization": "Forest Watch",
        "phone_number": "+91-9988776655"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["email"] == payload["email"]
    assert data["full_name"] == payload["full_name"]
    assert data["role"] == "COMMUNITY"
    assert "id" in data

def test_register_duplicate_email_fails(client, test_users):
    payload = {
        "email": "test_admin@firelens.org",
        "password": "password123",
        "full_name": "Duplicate Admin",
        "role": "ADMIN"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "already registered" in response.json()["detail"]

def test_login_success(client, test_users):
    form_data = {
        "username": "test_admin@firelens.org",
        "password": "admin123"
    }
    response = client.post("/api/auth/login", data=form_data)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "test_admin@firelens.org"
    assert data["user"]["role"] == "ADMIN"

def test_login_invalid_password(client, test_users):
    form_data = {
        "username": "test_admin@firelens.org",
        "password": "wrong_password"
    }
    response = client.post("/api/auth/login", data=form_data)
    assert response.status_code == status.HTTP_401_UNAUTHORIZED

def test_get_me_authorized(client, test_users):
    headers = test_users["admin_headers"]
    response = client.get("/api/auth/me", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["email"] == "test_admin@firelens.org"
    assert data["role"] == "ADMIN"

def test_get_me_unauthorized(client):
    response = client.get("/api/auth/me")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
