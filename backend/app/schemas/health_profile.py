from datetime import date, datetime
from decimal import Decimal
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class HealthProfileCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  date_of_birth: date | None = None
  biological_sex: Literal["male", "female", "intersex", "unknown"] | None = None
  blood_group: Literal["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] | None = None
  height_cm: Decimal | None = Field(default=None, gt=0, le=300, max_digits=5, decimal_places=2)
  weight_kg: Decimal | None = Field(default=None, gt=0, le=700, max_digits=5, decimal_places=2)

  @field_validator("date_of_birth")
  @classmethod
  def validate_date_of_birth(cls, value: date | None) -> date | None:
    if value is not None and value > date.today():
      raise ValueError("Date of birth cannot be in the future.")
    return value


class HealthProfileResponse(HealthProfileCreate):
  model_config = ConfigDict(from_attributes=True, extra="forbid")

  user_id: UUID
  created_at: datetime
  updated_at: datetime
