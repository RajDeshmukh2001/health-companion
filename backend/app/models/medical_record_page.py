from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
  CheckConstraint,
  DateTime,
  ForeignKey,
  Integer,
  Text,
  UniqueConstraint,
  Uuid,
  func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MedicalRecordPage(Base):
  __tablename__ = "medical_record_pages"
  __table_args__ = (
    CheckConstraint(
      "page_number > 0",
      name="positive_page_number",
    ),
    UniqueConstraint(
      "medical_record_id",
      "page_number",
      name="uq_medical_record_pages_record_page",
    ),
  )

  id: Mapped[UUID] = mapped_column(
    Uuid,
    primary_key=True,
    default=uuid4,
  )

  medical_record_id: Mapped[UUID] = mapped_column(
    Uuid,
    ForeignKey("medical_records.id", ondelete="CASCADE"),
    nullable=False,
  )

  page_number: Mapped[int] = mapped_column(
    Integer,
    nullable=False,
  )

  content: Mapped[str] = mapped_column(
    Text,
    nullable=False,
  )

  created_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now(),
    nullable=False,
  )

  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
