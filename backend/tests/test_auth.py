from datetime import UTC, datetime
from unittest.mock import AsyncMock
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import SQLAlchemyError

from app.api import dependencies
from app.core.security import AuthenticatedUser
from app.db.session import get_db
from app.main import app
from app.models.profile import Profile


@pytest.fixture
def auth_context(monkeypatch: pytest.MonkeyPatch):
  user = AuthenticatedUser(
    id=uuid4(),
    email="demo@example.com",
  )

  profile = Profile(
    id=user.id,
    full_name="Demo User",
    created_at=datetime.now(UTC),
    updated_at=datetime.now(UTC),
  )

  db = AsyncMock()
  db.get.return_value = profile

  async def override_get_db():
    yield db

  def mock_verify_token(token: str) -> AuthenticatedUser:
    if token != "valid-token":
      raise jwt.InvalidTokenError("Invalid token")

    return user

  monkeypatch.setattr(
    dependencies,
    "verify_access_token",
    mock_verify_token,
  )

  app.dependency_overrides[get_db] = override_get_db

  try:
    with TestClient(app) as client:
      yield client, db, user
  finally:
    app.dependency_overrides.pop(get_db, None)


def test_get_me_without_token(auth_context):
  client, db, _ = auth_context

  response = client.get("/api/v1/auth/me")

  assert response.status_code == 401
  db.get.assert_not_awaited()


def test_get_me_with_invalid_token(auth_context):
  client, db, _ = auth_context

  response = client.get(
    "/api/v1/auth/me",
    headers={"Authorization": "Bearer invalid-token"},
  )

  assert response.status_code == 401
  db.get.assert_not_awaited()


def test_get_me_with_valid_token(auth_context):
  client, db, user = auth_context

  response = client.get(
    "/api/v1/auth/me",
    headers={"Authorization": "Bearer valid-token"},
  )

  assert response.status_code == 200

  data = response.json()

  assert data["id"] == str(user.id)
  assert data["full_name"] == "Demo User"
  assert data["email"] == user.email

  db.get.assert_awaited_once_with(Profile, user.id)


def test_get_me_profile_not_found(auth_context):
  client, db, _ = auth_context
  db.get.return_value = None

  response = client.get(
    "/api/v1/auth/me",
    headers={"Authorization": "Bearer valid-token"},
  )

  assert response.status_code == 404


def test_get_me_database_unavailable(auth_context):
  client, db, _ = auth_context
  db.get.side_effect = SQLAlchemyError("Database unavailable")

  response = client.get(
    "/api/v1/auth/me",
    headers={"Authorization": "Bearer valid-token"},
  )

  assert response.status_code == 503
