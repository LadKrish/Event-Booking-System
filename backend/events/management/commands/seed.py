import json
from datetime import timedelta
from decimal import Decimal
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from events.models import Event

User = get_user_model()


class Command(BaseCommand):
    help = "Seed admin user and sample BookMyShow-style events."

    def handle(self, *args, **options):
        admin, created = User.objects.get_or_create(
            email="admin@demo.com",
            defaults={"role": User.Role.ADMIN, "is_staff": True},
        )
        if created:
            admin.set_password("Admin@123")
            admin.save()
            self.stdout.write(self.style.SUCCESS("Created admin@demo.com"))

        seed_path = Path(__file__).resolve().parents[2] / "seed_data.json"
        items = json.loads(seed_path.read_text(encoding="utf-8"))
        now = timezone.now()

        for item in items:
            delta = timedelta(
                days=item.get("days_from_now", 0),
                hours=item.get("hours_from_now", 0),
            )
            Event.objects.update_or_create(
                code=item["code"],
                defaults={
                    "name": item["name"],
                    "venue": item["venue"],
                    "city": item["city"],
                    "category": item["category"],
                    "starts_at": now + delta,
                    "price": Decimal(item["price"]),
                    "seats_available": item["seats_available"],
                },
            )
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(items)} events."))
