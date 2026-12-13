from rest_framework import serializers

from events.models import Event


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = (
            "id",
            "code",
            "name",
            "venue",
            "city",
            "category",
            "starts_at",
            "price",
            "seats_available",
        )
        extra_kwargs = {"code": {"validators": []}}


class AddSeatsSerializer(serializers.Serializer):
    seats = serializers.IntegerField()
