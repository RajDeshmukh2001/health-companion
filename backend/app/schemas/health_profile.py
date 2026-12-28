from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Self
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class HealthProfileCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  date_of_birth: date
  biological_sex: Literal["male", "female", "intersex", "unknown"]
  blood_group: Literal["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] | None = None
  height_cm: Decimal | None = Field(default=None, gt=0, le=300, max_digits=5, decimal_places=2)
  weight_kg: Decimal | None = Field(default=None, gt=0, le=700, max_digits=5, decimal_places=2)
  systolic_bp: int | None = Field(default=None, strict=True, gt=0, le=2147483647)
  diastolic_bp: int | None = Field(default=None, strict=True, gt=0, le=2147483647)

  @field_validator("date_of_birth")
  @classmethod
  def validate_date_of_birth(cls, value: date) -> date:
    if value > date.today():
      raise ValueError("Date of birth cannot be in the future.")
    return value

  @model_validator(mode="after")
  def validate_blood_pressure(self) -> Self:
    if (self.systolic_bp is None) != (self.diastolic_bp is None):
      raise ValueError("Both blood pressure values must be provided together.")
    if (
      self.systolic_bp is not None
      and self.diastolic_bp is not None
      and self.systolic_bp <= self.diastolic_bp
    ):
      raise ValueError("Systolic blood pressure must be greater than diastolic.")
    return self


class HealthProfileResponse(HealthProfileCreate):
  model_config = ConfigDict(from_attributes=True, extra="forbid")

  user_id: UUID
  created_at: datetime
  updated_at: datetime
