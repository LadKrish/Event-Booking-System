import pytest
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_register_returns_jwt_token():
    client = APIClient()
    resp = client.post(
        "/api/auth/register",
        {"email": "bob@example.com", "password": "Password123!"},
        format="json",
    )
    assert resp.status_code == 201
    assert "access" in resp.data
    assert resp.data["user"]["email"] == "bob@example.com"
    assert resp.data["user"]["role"] == "USER"


@pytest.mark.django_db
def test_login_returns_jwt_token():
    client = APIClient()
    client.post(
        "/api/auth/register",
        {"email": "carol@example.com", "password": "Password123!"},
        format="json",
    )
    resp = client.post(
        "/api/auth/login",
        {"email": "carol@example.com", "password": "Password123!"},
        format="json",
    )
    assert resp.status_code == 200
    assert "access" in resp.data
    assert resp.data["user"]["email"] == "carol@example.com"


@pytest.mark.django_db
def test_login_invalid_credentials_returns_401():
    client = APIClient()
    resp = client.post(
        "/api/auth/login",
        {"email": "nobody@example.com", "password": "wrong"},
        format="json",
    )
    assert resp.status_code == 401
