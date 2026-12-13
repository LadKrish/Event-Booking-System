from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from events.models import Event
from events.services import (
    ConflictError,
    add_seats,
    create_event,
    list_upcoming_events,
    search_events,
    update_event,
)


@pytest.mark.django_db
def test_create_event_and_duplicate_code_raises_conflict():
    starts = timezone.now() + timedelta(days=5)
    event = create_event(
        code="EVT-001",
        name="Indie Night",
        venue="Topkhana",
        city="Ahmedabad",
        category="concert",
        starts_at=starts,
        price=Decimal("499.00"),
        seats_available=100,
    )
    assert event.code == "EVT-001"

    with pytest.raises(ConflictError):
        create_event(
            code="EVT-001",
            name="Other",
            venue="V",
            city="Mumbai",
            category="concert",
            starts_at=starts,
            price=Decimal("299.00"),
            seats_available=50,
        )


@pytest.mark.django_db
def test_update_event_duplicate_code_raises_conflict():
    starts = timezone.now() + timedelta(days=5)
    e1 = create_event(
        code="EVT-A",
        name="A",
        venue="V1",
        city="Mumbai",
        category="concert",
        starts_at=starts,
        price=Decimal("500.00"),
        seats_available=10,
    )
    e2 = create_event(
        code="EVT-B",
        name="B",
        venue="V2",
        city="Delhi",
        category="sports",
        starts_at=starts,
        price=Decimal("600.00"),
        seats_available=20,
    )
    with pytest.raises(ConflictError):
        update_event(e2, code=e1.code)


@pytest.mark.django_db
def test_add_seats_positive_and_non_positive():
    starts = timezone.now() + timedelta(days=2)
    event = create_event(
        code="EVT-SEAT",
        name="Comedy",
        venue="Club",
        city="Pune",
        category="theatre",
        starts_at=starts,
        price=Decimal("399.00"),
        seats_available=5,
    )
    updated = add_seats(event, 10)
    assert updated.seats_available == 15

    with pytest.raises(ValidationError):
        add_seats(event, 0)


@pytest.mark.django_db
def test_list_upcoming_and_search_events():
    now = timezone.now()
    create_event(
        code="PAST-1",
        name="Old Show",
        venue="V",
        city="Delhi",
        category="theatre",
        starts_at=now - timedelta(days=1),
        price=Decimal("200.00"),
        seats_available=10,
    )
    create_event(
        code="FUT-1",
        name="Jazz Night",
        venue="Blue Note",
        city="Mumbai",
        category="concert",
        starts_at=now + timedelta(days=3),
        price=Decimal("1200.00"),
        seats_available=30,
    )
    upcoming = list_upcoming_events()
    assert [e.code for e in upcoming] == ["FUT-1"]

    results = search_events({"category": "concert", "min_price": "1000"})
    assert [e.code for e in results] == ["FUT-1"]
    assert search_events({"name": "nonexistent"}).count() == 0
