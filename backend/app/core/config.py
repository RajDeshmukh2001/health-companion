from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


class Settings(BaseSettings):
  app_name: str = "Health Companion"
  app_version: str = "0.1.0"
  app_env: Literal["development", "testing", "production"] = "development"
  debug: bool = False
  api_v1_prefix: str = "/api/v1"
  cors_origins: list[str] = ["http://localhost:5173"]

  model_config = SettingsConfigDict(
    env_file=".env",
    env_file_encoding="utf-8",
    extra="ignore",
  )

  # Database configuration
  db_host: str = "127.0.0.1"
  db_port: int = Field(default=5433, ge=1, le=65535)
  db_name: str
  db_user: str
  db_password: SecretStr
  db_ssl_mode: Literal["disable", "require", "verify-ca", "verify-full"] = "disable"
  db_ssl_root_cert: str | None = None

  # Supabase configuration
  supabase_url: str
  supabase_secret_key: SecretStr = Field(min_length=1)
  supabase_storage_bucket: str = Field(min_length=1)
  supabase_jwt_audience: str = "authenticated"

  # LLM
  ai_api_key: SecretStr
  model: str

  @property
  def database_url(self) -> URL:
    query: dict[str, str] = {"sslmode": self.db_ssl_mode}

    if self.db_ssl_root_cert:
      query["sslrootcert"] = self.db_ssl_root_cert

    return URL.create(
      drivername="postgresql+psycopg",
      username=self.db_user,
      password=self.db_password.get_secret_value(),
      host=self.db_host,
      port=self.db_port,
      database=self.db_name,
      query=query,
    )

  @property
  def supabase_jwt_issuer(self) -> str:
    return f"{self.supabase_url.rstrip('/')}/auth/v1"

  @property
  def supabase_jwks_url(self) -> str:
    return f"{self.supabase_jwt_issuer}/.well-known/jwks.json"


@lru_cache
def get_settings() -> Settings:
  return Settings()  # pyright: ignore[reportCallIssue]
