from django.urls import path

from bookings.views import BookEventView
from events.views import (
    EventAddSeatsView,
    EventDetailView,
    EventListCreateView,
    EventSearchView,
)

urlpatterns = [
    path("", EventListCreateView.as_view(), name="event-list-create"),
    path("/search", EventSearchView.as_view(), name="event-search"),
    path("/<int:event_id>", EventDetailView.as_view(), name="event-detail"),
    path(
        "/<int:event_id>/add-seats",
        EventAddSeatsView.as_view(),
        name="event-add-seats",
    ),
    path("/<int:event_id>/book", BookEventView.as_view(), name="event-book"),
]
