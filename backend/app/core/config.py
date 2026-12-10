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

  @property
  def database_url(self) -> URL:
    return URL.create(
      drivername="postgresql+psycopg",
      username=self.db_user,
      password=self.db_password.get_secret_value(),
      host=self.db_host,
      port=self.db_port,
      database=self.db_name,
    )


@lru_cache
def get_settings() -> Settings:
  return Settings()  # pyright: ignore[reportCallIssue]
