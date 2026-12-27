from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

type RecordCategory = Literal[
  "lab_report",
  "prescription",
  "visit_summary",
  "specialist_note",
  "imaging_report",
  "discharge_summary",
  "other",
]
type ProcessingStatus = Literal["pending", "processing", "processed", "failed", "unsupported"]


class MedicalRecordResponse(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: UUID
  file_name: str
  mime_type: Literal["application/pdf", "image/jpeg", "image/png"]
  category: RecordCategory
  file_size: int
  processing_status: ProcessingStatus
  created_at: datetime
  updated_at: datetime


class MedicalRecordPageResponse(BaseModel):
  items: list[MedicalRecordResponse]
  page: int
  page_size: int = 10
  total_items: int
  total_pages: int


class MedicalRecordFileResponse(BaseModel):
  url: str
  expires_in: int = 300


class MedicalRecordPageContent(BaseModel):
  page_number: int = Field(gt=0)
  content: str = Field(min_length=1)


class MedicalRecordExtractionResponse(BaseModel):
  pages: list[MedicalRecordPageContent] = Field(
    min_length=1,
    max_length=15,
  )


class MedicalRecordApprovedContent(BaseModel):
  pages: list[MedicalRecordPageContent] = Field(
    min_length=1,
    max_length=15,
  )
