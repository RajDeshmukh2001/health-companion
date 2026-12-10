from datetime import UTC, datetime, timedelta
from unittest.mock import Mock
from uuid import uuid4

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import ec

from app.core import security
from app.core.config import get_settings


@pytest.fixture
def signing_key(monkeypatch: pytest.MonkeyPatch):
  private_key = ec.generate_private_key(ec.SECP256R1())

  jwks_client = Mock()
  jwks_client.get_signing_key_from_jwt.return_value.key = private_key.public_key()

  monkeypatch.setattr(
    security,
    "get_jwks_client",
    lambda: jwks_client,
  )

  return private_key


def create_claims() -> dict[str, object]:
  settings = get_settings()
  now = datetime.now(UTC)

  return {
    "sub": str(uuid4()),
    "email": "demo@example.com",
    "role": "authenticated",
    "is_anonymous": False,
    "iss": settings.supabase_jwt_issuer,
    "aud": settings.supabase_jwt_audience,
    "iat": now,
    "exp": now + timedelta(minutes=15),
  }


def test_valid_access_token(signing_key):
  claims = create_claims()

  token = jwt.encode(
    claims,
    signing_key,
    algorithm="ES256",
  )

  user = security.verify_access_token(token)

  assert str(user.id) == claims["sub"]
  assert user.email == claims["email"]


@pytest.mark.parametrize(
  ("claim", "value"),
  [
    ("iss", "https://invalid.example.com"),
    ("aud", "invalid"),
    ("role", "anon"),
    ("is_anonymous", True),
    ("sub", "invalid-uuid"),
    ("email", ""),
    ("exp", 0),
  ],
)
def test_invalid_claims(signing_key, claim, value):
  claims = create_claims()
  claims[claim] = value

  token = jwt.encode(
    claims,
    signing_key,
    algorithm="ES256",
  )

  with pytest.raises(jwt.InvalidTokenError):
    security.verify_access_token(token)


def test_invalid_signature(signing_key):
  different_key = ec.generate_private_key(ec.SECP256R1())

  token = jwt.encode(
    create_claims(),
    different_key,
    algorithm="ES256",
  )

  with pytest.raises(jwt.InvalidTokenError):
    security.verify_access_token(token)


def test_unsupported_algorithm():
  token = jwt.encode(
    create_claims(),
    "a" * 32,
    algorithm="HS256",
  )

  with pytest.raises(jwt.InvalidTokenError):
    security.verify_access_token(token)


def test_malformed_token():
  with pytest.raises(jwt.InvalidTokenError):
    security.verify_access_token("invalid-token")
