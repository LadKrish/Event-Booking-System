import pytest
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.mark.django_db
def test_create_user_with_email_and_default_role():
    user = User.objects.create_user(email="alice@example.com", password="Password123!")
    assert user.email == "alice@example.com"
    assert user.role == User.Role.USER
    assert user.check_password("Password123!")


@pytest.mark.django_db
def test_create_admin_user():
    admin = User.objects.create_user(
        email="admin@example.com",
        password="Password123!",
        role=User.Role.ADMIN,
    )
    assert admin.role == User.Role.ADMIN
