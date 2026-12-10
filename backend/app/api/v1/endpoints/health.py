from typing import Literal

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies import DBSession

router = APIRouter(tags=["Health"])


class HealthResponse(BaseModel):
  status: Literal["healthy"] = "healthy"


class ReadinessResponse(BaseModel):
  status: Literal["ready"] = "ready"
  database: Literal["connected"] = "connected"
  pgvector: Literal["enabled"] = "enabled"


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
  return HealthResponse()


@router.get("/ready", response_model=ReadinessResponse)
async def readiness_check(db: DBSession) -> ReadinessResponse:
  try:
    await db.execute(text("SELECT 1"))

    result = await db.execute(
      text("SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector')")
    )

    if not result.scalar_one():
      raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Required database extension is unavailable.",
      )

  except SQLAlchemyError as exc:
    raise HTTPException(
      status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
      detail="Database is unavailable.",
    ) from exc

  return ReadinessResponse()
