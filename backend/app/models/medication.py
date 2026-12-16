from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Medication(Base):
  __tablename__ = "medications"
  __table_args__ = (
    CheckConstraint("char_length(btrim(name)) BETWEEN 2 AND 150", name="name_length"),
    CheckConstraint("char_length(btrim(purpose)) BETWEEN 2 AND 100", name="purpose_length"),
    CheckConstraint("char_length(btrim(dosage)) BETWEEN 1 AND 100", name="dosage_length"),
    CheckConstraint("char_length(btrim(frequency)) BETWEEN 2 AND 100", name="frequency_length"),
    CheckConstraint("char_length(notes) <= 1000", name="notes_length"),
    CheckConstraint("status IN ('active', 'paused')", name="status_valid"),
  )

  id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
  user_id: Mapped[UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"))
  name: Mapped[str] = mapped_column(String(150))
  purpose: Mapped[str] = mapped_column(String(150))
  dosage: Mapped[str] = mapped_column(String(100))
  frequency: Mapped[str] = mapped_column(String(100))
  prescriber: Mapped[str | None] = mapped_column(String(150))
  notes: Mapped[str | None] = mapped_column(Text)
  status: Mapped[str] = mapped_column(String(20), server_default="active")
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
