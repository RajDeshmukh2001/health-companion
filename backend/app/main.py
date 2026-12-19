from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from supabase.aiohttp import create_aclient

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.middleware import MedicalRecordUploadLimit
from app.db.session import engine

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
  try:
    async with create_aclient(
      settings.supabase_url, settings.supabase_secret_key.get_secret_value()
    ) as client:
      _app.state.storage = client.storage.from_(settings.supabase_storage_bucket)
      yield
  finally:
    await engine.dispose()


app = FastAPI(
  title=settings.app_name,
  version=settings.app_version,
  debug=settings.debug,
  description="AI-powered personal health information assistant.",
  lifespan=lifespan,
)

app.add_middleware(MedicalRecordUploadLimit, path=f"{settings.api_v1_prefix}/medical-records")

# Register CORS last so it also wraps upload limit responses.
app.add_middleware(
  CORSMiddleware,
  allow_origins=settings.cors_origins,
  allow_credentials=False,
  allow_methods=["*"],
  allow_headers=["Content-Type", "Authorization"],
)

app.include_router(
  api_router,
  prefix=settings.api_v1_prefix,
)
