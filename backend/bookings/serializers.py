from rest_framework import serializers

from bookings.models import Booking
from events.serializers import EventSerializer


class BookTicketsSerializer(serializers.Serializer):
    tickets = serializers.IntegerField()


class BookingSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = (
            "id",
            "event",
            "tickets",
            "total_price",
            "booked_at",
            "status",
        )
