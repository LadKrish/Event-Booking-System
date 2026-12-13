from django.db.models import F, QuerySet
from django.utils import timezone
from rest_framework import status
from rest_framework.exceptions import APIException, ValidationError

from events.models import Event


class ConflictError(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "Resource conflict."
    default_code = "conflict"


def create_event(**data) -> Event:
    """Create a new event, enforcing unique event code."""
    if Event.objects.filter(code=data["code"]).exists():
        raise ConflictError(f"Event code '{data['code']}' already exists.")
    # CUSTOM LOGIC HERE: e.g. default seat buffer, auto-tagging
    return Event.objects.create(**data)


def update_event(event: Event, **data) -> Event:
    """Update an existing event, enforcing unique event code."""
    new_code = data.get("code")
    if new_code and Event.objects.filter(code=new_code).exclude(pk=event.pk).exists():
        raise ConflictError(f"Event code '{new_code}' already exists.")
    for field, value in data.items():
        setattr(event, field, value)
    event.save()
    return event


def add_seats(event: Event, seats: int) -> Event:
    """Add a positive number of seats to an event."""
    if not isinstance(seats, int) or seats <= 0:
        raise ValidationError({"seats": "Seats must be a positive integer."})
    Event.objects.filter(pk=event.pk).update(seats_available=F("seats_available") + seats)
    event.refresh_from_db()
    return event


def list_upcoming_events() -> QuerySet[Event]:
    """Return all events that have not started yet."""
    return Event.objects.filter(starts_at__gt=timezone.now())


def search_events(params: dict) -> QuerySet[Event]:
    """Filter upcoming events by name, venue, category, date range, and price."""
    qs = list_upcoming_events()
    if name := params.get("name"):
        qs = qs.filter(name__icontains=name)
    if venue := params.get("venue"):
        qs = qs.filter(venue__icontains=venue)
    if category := params.get("category"):
        qs = qs.filter(category=category)
    if date_from := params.get("date_from"):
        qs = qs.filter(starts_at__date__gte=date_from)
    if date_to := params.get("date_to"):
        qs = qs.filter(starts_at__date__lte=date_to)
    if min_price := params.get("min_price"):
        qs = qs.filter(price__gte=min_price)
    if max_price := params.get("max_price"):
        qs = qs.filter(price__lte=max_price)
    return qs
