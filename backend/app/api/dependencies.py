from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import AuthenticatedUser, verify_access_token
from app.db.session import get_db

DBSession = Annotated[AsyncSession, Depends(get_db)]

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
  credentials: Annotated[
    HTTPAuthorizationCredentials | None,
    Depends(bearer_scheme),
  ],
) -> AuthenticatedUser:
  unauthorized = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Invalid or missing access token.",
    headers={"WWW-Authenticate": "Bearer"},
  )

  if credentials is None:
    raise unauthorized

  try:
    return verify_access_token(credentials.credentials)

  except jwt.PyJWKClientConnectionError as exc:
    raise HTTPException(
      status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
      detail="Authentication service is unavailable.",
    ) from exc

  except (jwt.InvalidTokenError, jwt.PyJWKClientError) as exc:
    raise unauthorized from exc


CurrentUser = Annotated[
  AuthenticatedUser,
  Depends(get_current_user),
]
