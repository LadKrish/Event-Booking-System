from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from events.models import Event

User = get_user_model()


@pytest.mark.django_db
def test_book_list_and_cancel_endpoints():
    user = User.objects.create_user(email="b1@example.com", password="Password123!")
    other = User.objects.create_user(email="b2@example.com", password="Password123!")
    event = Event.objects.create(
        code="EVT-VIEW",
        name="Live Gig",
        venue="Club",
        city="Delhi",
        category="concert",
        starts_at=timezone.now() + timedelta(days=3),
        price=Decimal("750.00"),
        seats_available=5,
    )

    client = APIClient()
    client.force_authenticate(user=user)

    book_resp = client.post(
        f"/api/events/{event.id}/book", {"tickets": 2}, format="json"
    )
    assert book_resp.status_code == 201
    booking_id = book_resp.data["id"]

    me_resp = client.get("/api/bookings/me")
    assert me_resp.status_code == 200
    assert len(me_resp.data) == 1

    other_client = APIClient()
    other_client.force_authenticate(user=other)
    assert (
        other_client.post(f"/api/bookings/{booking_id}/cancel").status_code == 403
    )

    cancel_resp = client.post(f"/api/bookings/{booking_id}/cancel")
    assert cancel_resp.status_code == 200
    assert cancel_resp.data["status"] == "CANCELLED"
