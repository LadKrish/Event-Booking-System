from django.contrib.auth import authenticate, get_user_model
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


def _tokens_for_user(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": {"id": user.id, "email": user.email, "role": user.role},
    }


def register_user(email: str, password: str) -> dict:
    """Create a new standard user and return JWT tokens."""
    if User.objects.filter(email__iexact=email).exists():
        raise ValidationError({"email": "Email already registered."})
    # CUSTOM LOGIC HERE: e.g. welcome email, invite code, default role override
    user = User.objects.create_user(email=email, password=password)
    return _tokens_for_user(user)


def authenticate_user(email: str, password: str) -> dict:
    """Verify credentials and return JWT tokens."""
    user = authenticate(username=email, password=password)
    if user is None:
        raise AuthenticationFailed("Invalid email or password.")
    return _tokens_for_user(user)
