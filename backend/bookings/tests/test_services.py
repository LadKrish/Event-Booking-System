from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.db import OperationalError, close_old_connections
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from bookings.models import Booking
from bookings.services import book_tickets, cancel_booking
from events.models import Event

User = get_user_model()


def _make_event(seats=10, days=5, price="500.00", code="EVT-1"):
    return Event.objects.create(
        code=code,
        name="Test Event",
        venue="Venue",
        city="Mumbai",
        category="concert",
        starts_at=timezone.now() + timedelta(days=days),
        price=Decimal(price),
        seats_available=seats,
    )


@pytest.mark.django_db
def test_book_tickets_happy_path_and_failures():
    user = User.objects.create_user(email="u1@example.com", password="Password123!")
    event = _make_event(seats=5, price="400.00")

    booking = book_tickets(user=user, event_id=event.id, tickets=2)
    event.refresh_from_db()
    assert booking.tickets == 2
    assert booking.total_price == Decimal("800.00")
    assert booking.status == Booking.Status.CONFIRMED
    assert event.seats_available == 3

    with pytest.raises(ValidationError):
        book_tickets(user=user, event_id=event.id, tickets=0)

    with pytest.raises(ValidationError):
        book_tickets(user=user, event_id=event.id, tickets=4)

    event.refresh_from_db()
    assert event.seats_available == 3


@pytest.mark.django_db
def test_cannot_book_past_event():
    user = User.objects.create_user(email="u2@example.com", password="Password123!")
    past_event = _make_event(seats=10, days=-1, code="PAST-EVT")
    with pytest.raises(ValidationError):
        book_tickets(user=user, event_id=past_event.id, tickets=1)


@pytest.mark.django_db
def test_cancel_booking_happy_and_failure_paths():
    owner = User.objects.create_user(email="owner@example.com", password="Password123!")
    other = User.objects.create_user(email="other@example.com", password="Password123!")
    event = _make_event(seats=10, code="EVT-CAN")
    booking = book_tickets(user=owner, event_id=event.id, tickets=3)

    with pytest.raises(PermissionDenied):
        cancel_booking(user=other, booking_id=booking.id)

    cancelled = cancel_booking(user=owner, booking_id=booking.id)
    event.refresh_from_db()
    assert cancelled.status == Booking.Status.CANCELLED
    assert event.seats_available == 10

    with pytest.raises(ValidationError):
        cancel_booking(user=owner, booking_id=booking.id)


@pytest.mark.django_db(transaction=True)
def test_concurrent_booking_never_oversells():
    u1 = User.objects.create_user(email="c1@example.com", password="Password123!")
    u2 = User.objects.create_user(email="c2@example.com", password="Password123!")
    event = _make_event(seats=1, code="EVT-CONC")

    def _try_book(user):
        close_old_connections()
        try:
            book_tickets(user=user, event_id=event.id, tickets=1)
            return "ok"
        except (ValidationError, OperationalError):
            return "fail"

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(_try_book, [u1, u2]))

    event.refresh_from_db()
    assert results.count("ok") == 1
    assert results.count("fail") == 1
    assert event.seats_available == 0
