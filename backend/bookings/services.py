from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from bookings.models import Booking
from config.constants import MAX_TICKETS_PER_BOOKING
from events.models import Event


def book_tickets(user, event_id: int, tickets: int) -> Booking:
    """Atomically book tickets for an upcoming event without overselling."""
    if not isinstance(tickets, int) or tickets < 1:
        raise ValidationError({"tickets": "Tickets must be at least 1."})
    if tickets > MAX_TICKETS_PER_BOOKING:
        raise ValidationError(
            {"tickets": f"Maximum {MAX_TICKETS_PER_BOOKING} tickets per booking."}
        )
    # CUSTOM LOGIC HERE: e.g. discount, promo code, max tickets per user

    with transaction.atomic():
        event = get_object_or_404(Event, pk=event_id)
        if event.starts_at <= timezone.now():
            raise ValidationError({"event": "Cannot book a past event."})

        updated = Event.objects.filter(
            pk=event_id, seats_available__gte=tickets
        ).update(seats_available=F("seats_available") - tickets)
        if updated == 0:
            raise ValidationError({"tickets": "Not enough seats available."})

        total_price = event.price * tickets
        return Booking.objects.create(
            user=user,
            event=event,
            tickets=tickets,
            total_price=total_price,
            status=Booking.Status.CONFIRMED,
        )


def cancel_booking(user, booking_id: int) -> Booking:
    """Cancel a confirmed booking owned by user before event start and restore seats."""
    with transaction.atomic():
        booking = get_object_or_404(
            Booking.objects.select_related("event"), pk=booking_id
        )
        if booking.user_id != user.id:
            raise PermissionDenied("You can only cancel your own booking.")
        if booking.status == Booking.Status.CANCELLED:
            raise ValidationError({"status": "Booking is already cancelled."})
        if booking.event.starts_at <= timezone.now():
            raise ValidationError({"event": "Cannot cancel after event has started."})

        updated = Booking.objects.filter(
            pk=booking.pk, status=Booking.Status.CONFIRMED
        ).update(status=Booking.Status.CANCELLED)
        if updated == 0:
            raise ValidationError({"status": "Booking is already cancelled."})

        Event.objects.filter(pk=booking.event_id).update(
            seats_available=F("seats_available") + booking.tickets
        )
        booking.refresh_from_db()
        return booking
