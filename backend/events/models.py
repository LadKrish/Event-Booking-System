from django.db import models


class Event(models.Model):
    """Ticketed event with price stored in INR."""

    class Category(models.TextChoices):
        CONCERT = "concert", "Concert"
        CONFERENCE = "conference", "Conference"
        SPORTS = "sports", "Sports"
        THEATRE = "theatre", "Theatre"

    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=Category.choices)
    starts_at = models.DateTimeField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    seats_available = models.PositiveIntegerField()

    class Meta:
        ordering = ["starts_at"]

    def __str__(self) -> str:
        return f"{self.code} - {self.name}"
