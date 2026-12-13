from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from events.models import Event
from events.permissions import IsAdminRole
from events.serializers import AddSeatsSerializer, EventSerializer
from events.services import (
    add_seats,
    create_event,
    list_upcoming_events,
    search_events,
    update_event,
)


class EventListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminRole()]
        return [AllowAny()]

    def get(self, request: Request) -> Response:
        events = list_upcoming_events()
        return Response(EventSerializer(events, many=True).data)

    def post(self, request: Request) -> Response:
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = create_event(**serializer.validated_data)
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)


class EventSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request: Request) -> Response:
        events = search_events(request.query_params)
        return Response(EventSerializer(events, many=True).data)


class EventDetailView(APIView):
    permission_classes = [IsAdminRole]

    def put(self, request: Request, event_id: int) -> Response:
        event = get_object_or_404(Event, pk=event_id)
        serializer = EventSerializer(event, data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = update_event(event, **serializer.validated_data)
        return Response(EventSerializer(updated).data)

    def delete(self, request: Request, event_id: int) -> Response:
        event = get_object_or_404(Event, pk=event_id)
        event.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EventAddSeatsView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request: Request, event_id: int) -> Response:
        event = get_object_or_404(Event, pk=event_id)
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = add_seats(event, serializer.validated_data["seats"])
        return Response(EventSerializer(updated).data)
