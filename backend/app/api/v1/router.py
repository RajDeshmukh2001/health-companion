from fastapi import APIRouter

from app.api.v1.endpoints import auth, health, health_profile, medications

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(health_profile.router)
api_router.include_router(medications.router)
