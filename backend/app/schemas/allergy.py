from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class AllergyCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  allergen_name: Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)
  ]
  allergy_type: Literal["medication", "food", "environmental", "other", "unknown"]
  reaction: str | None = Field(default=None, max_length=500)
  severity: Literal["mild", "moderate", "severe", "unknown"] | None = Field(
    default=None, description="User-reported severity; not assessed by the application."
  )
  notes: str | None = Field(default=None, max_length=1000)


class AllergyResponse(AllergyCreate):
  model_config = ConfigDict(from_attributes=True, extra="forbid")

  id: UUID
  created_at: datetime
  updated_at: datetime
