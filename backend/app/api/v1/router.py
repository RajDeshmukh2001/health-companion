from fastapi import APIRouter

from app.api.v1.endpoints import (
  auth,
  dashboard,
  health,
  health_profile,
  medical_records,
  medications,
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(dashboard.router)
api_router.include_router(health_profile.router)
api_router.include_router(medications.router)
api_router.include_router(medical_records.router)
