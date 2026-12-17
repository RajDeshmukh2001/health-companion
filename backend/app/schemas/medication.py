from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


class MedicationCreate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
  purpose: (
    Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)] | None
  ) = None
  dosage: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
  frequency: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
  prescriber: str | None = Field(default=None, max_length=150)
  notes: str | None = Field(default=None, max_length=1000)


class MedicationResponse(MedicationCreate):
  model_config = ConfigDict(from_attributes=True)

  id: UUID
  status: Literal["active", "paused"]
  created_at: datetime
  updated_at: datetime


class MedicationStatusUpdate(BaseModel):
  model_config = ConfigDict(extra="forbid")

  status: Literal["active", "paused"]


class MedicationPageResponse(BaseModel):
  items: list[MedicationResponse]
  page: int = Field(ge=1)
  page_size: Literal[10] = 10
  total_items: int = Field(ge=0)
  total_pages: int = Field(ge=0)
