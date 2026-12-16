from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


class MedicalHistoryCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
  event_type: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
  event_date: date | None = None
  description: str | None = Field(default=None, max_length=2000)

  @field_validator("event_date")
  @classmethod
  def validate_event_date(cls, value: date | None) -> date | None:
    if value is not None and value > date.today():
      raise ValueError("Event date cannot be in the future.")
    return value


class MedicalHistoryResponse(MedicalHistoryCreate):
  model_config = ConfigDict(from_attributes=True)

  id: UUID
  created_at: datetime
  updated_at: datetime


class MedicalHistoryPageResponse(BaseModel):
  items: list[MedicalHistoryResponse]
  page: int = Field(ge=1)
  page_size: Literal[20] = 20
  total_items: int = Field(ge=0)
  total_pages: int = Field(ge=0)
