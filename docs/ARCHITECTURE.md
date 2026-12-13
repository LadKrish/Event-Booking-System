# Architecture

## Backend Layers (Django + DRF)
Each app (`users`, `events`, `bookings`) follows a strict 4-layer separation:
1. **`models.py`** — Data schema only (`User`, `Event`, `Booking`).
2. **`serializers.py`** — Input validation and JSON response shape.
3. **`services.py`** — All business rules, atomic transactions, and `# CUSTOM LOGIC HERE` extension points.
4. **`views.py`** — Thin HTTP adapters that validate input, call `services.py`, and return responses.

Errors across all endpoints are normalized by `config/exceptions.py` into:
```json
{ "error": { "code": "...", "message": "..." } }
```

## Booking Transaction Flow
1. `POST /api/events/<id>/book` validates `tickets` via `BookTicketsSerializer`.
2. `bookings.services.book_tickets` checks `1 <= tickets <= MAX_TICKETS_PER_BOOKING`.
3. Inside `transaction.atomic()`:
   - Loads `Event` and verifies `starts_at > now()`.
   - Executes a conditional atomic update:
     `Event.objects.filter(pk=event_id, seats_available__gte=tickets).update(seats_available=F("seats_available") - tickets)`
   - If `0` rows updated, raises `ValidationError("Not enough seats available.")` — preventing overselling under concurrent requests.
   - Creates `Booking` with `total_price = event.price * tickets` (INR snapshot).
4. `POST /api/bookings/<id>/cancel` runs in `transaction.atomic()`, verifies ownership, `CONFIRMED` status, and `starts_at > now()`, marks `CANCELLED`, and atomically restores `seats_available` via `F("seats_available") + booking.tickets`.
