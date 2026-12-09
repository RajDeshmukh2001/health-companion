from fastapi import FastAPI

from app.api.v1.router import api_router
from app.core.config import get_settings

from fastapi.middleware.cors import CORSMiddleware

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
    description="AI-powered personal health information assistant.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["Content-Type"],
)

app.include_router(
    api_router,
    prefix=settings.api_v1_prefix,
)
