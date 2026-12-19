from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MedicalRecord(Base):
  __tablename__ = "medical_records"
  __table_args__ = (
    CheckConstraint(
      "category IN ('lab_report', 'prescription', 'visit_summary', 'specialist_note', 'imaging_report', 'discharge_summary', 'other')",
      name="category_valid",
    ),
    CheckConstraint(
      "processing_status IN ('pending', 'processing', 'processed', 'failed', 'unsupported')",
      name="status_valid",
    ),
    CheckConstraint("file_size BETWEEN 1 AND 5242880", name="size_valid"),
    CheckConstraint(
      "mime_type IN ('application/pdf', 'image/jpeg', 'image/png')", name="mime_valid"
    ),
  )

  id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
  user_id: Mapped[UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"))
  file_name: Mapped[str] = mapped_column(String(255))
  storage_path: Mapped[str] = mapped_column(String(100), unique=True)
  mime_type: Mapped[str] = mapped_column(String(32))
  category: Mapped[str] = mapped_column(String(32))
  file_size: Mapped[int]
  processing_status: Mapped[str] = mapped_column(String(20), server_default="pending")
  processing_error: Mapped[str | None] = mapped_column(Text)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
