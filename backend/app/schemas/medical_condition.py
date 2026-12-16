from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator


class MedicalConditionCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
  diagnosis_date: date | None = None
  status: Literal["active", "controlled", "improving", "resolved", "unknown"]
  notes: str | None = Field(default=None, max_length=1000)

  @field_validator("diagnosis_date")
  @classmethod
  def validate_diagnosis_date(cls, value: date | None) -> date | None:
    if value is not None and value > date.today():
      raise ValueError("Diagnosis date cannot be in the future.")
    return value


class MedicalConditionResponse(MedicalConditionCreate):
  model_config = ConfigDict(from_attributes=True, extra="forbid")

  id: UUID
  user_id: UUID
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None


class MedicalConditionPageResponse(BaseModel):
  items: list[MedicalConditionResponse]
  page: int = Field(ge=1)
  page_size: Literal[5] = 5
  total_items: int = Field(ge=0)
  total_pages: int = Field(ge=0)
