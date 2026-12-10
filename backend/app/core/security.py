from dataclasses import dataclass
from functools import lru_cache
from uuid import UUID

import jwt
from jwt import PyJWKClient

from app.core.config import get_settings


@dataclass(frozen=True)
class AuthenticatedUser:
  id: UUID
  email: str


@lru_cache
def get_jwks_client() -> PyJWKClient:
  return PyJWKClient(
    get_settings().supabase_jwks_url,
    cache_keys=False,
    cache_jwk_set=True,
    lifespan=300,
    timeout=5,
  )


def verify_access_token(token: str) -> AuthenticatedUser:
  settings = get_settings()

  header = jwt.get_unverified_header(token)

  if header.get("alg") not in ("ES256", "RS256"):
    raise jwt.InvalidTokenError("Unsupported signing algorithm")

  signing_key = get_jwks_client().get_signing_key_from_jwt(token)

  claims = jwt.decode(
    token,
    signing_key.key,
    algorithms=["ES256", "RS256"],
    audience=settings.supabase_jwt_audience,
    issuer=settings.supabase_jwt_issuer,
    options={
      "require": [
        "exp",
        "iat",
        "sub",
        "aud",
        "iss",
        "role",
        "email",
        "is_anonymous",
      ],
    },
  )

  if claims["role"] != "authenticated":
    raise jwt.InvalidTokenError("Invalid user role")

  if claims["is_anonymous"] is not False:
    raise jwt.InvalidTokenError("Anonymous users are not allowed")

  email = claims["email"]

  if not isinstance(email, str) or not email.strip():
    raise jwt.InvalidTokenError("Invalid email claim")

  try:
    user_id = UUID(claims["sub"])
  except (ValueError, TypeError, AttributeError) as exc:
    raise jwt.InvalidTokenError("Invalid user ID") from exc

  return AuthenticatedUser(
    id=user_id,
    email=email,
  )
