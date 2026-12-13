from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

User = get_user_model()


def _auth_client(role="USER", email="u@example.com"):
    user = User.objects.create_user(email=email, password="Password123!", role=role)
    client = APIClient()
    client.force_authenticate(user=user)
    return client


@pytest.mark.django_db
def test_admin_can_crud_event_and_user_cannot():
    admin_client = _auth_client(role=User.Role.ADMIN, email="admin@example.com")
    user_client = _auth_client(role=User.Role.USER, email="user@example.com")

    payload = {
        "code": "KROWD-1",
        "name": "Tech Summit",
        "venue": "KTPO",
        "city": "Bengaluru",
        "category": "conference",
        "starts_at": (timezone.now() + timedelta(days=4)).isoformat(),
        "price": "1499.00",
        "seats_available": 50,
    }

    assert user_client.post("/api/events", payload, format="json").status_code == 403

    resp = admin_client.post("/api/events", payload, format="json")
    assert resp.status_code == 201
    event_id = resp.data["id"]

    dup = admin_client.post("/api/events", payload, format="json")
    assert dup.status_code == 409

    seat_resp = admin_client.post(
        f"/api/events/{event_id}/add-seats", {"seats": 25}, format="json"
    )
    assert seat_resp.status_code == 200
    assert seat_resp.data["seats_available"] == 75

    list_resp = user_client.get("/api/events")
    assert list_resp.status_code == 200
    assert len(list_resp.data) == 1

    search_resp = user_client.get("/api/events/search?category=conference")
    assert search_resp.status_code == 200
    assert len(search_resp.data) == 1

    del_resp = admin_client.delete(f"/api/events/{event_id}")
    assert del_resp.status_code == 204
