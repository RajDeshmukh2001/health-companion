from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MedicalCondition(Base):
  __tablename__ = "medical_conditions"
  __table_args__ = (
    CheckConstraint("char_length(btrim(name)) BETWEEN 2 AND 150", name="name_length"),
    CheckConstraint("diagnosis_date <= CURRENT_DATE", name="diagnosis_date_not_future"),
    CheckConstraint(
      "status IN ('active', 'controlled', 'improving', 'resolved', 'unknown')",
      name="status_valid",
    ),
    CheckConstraint("char_length(notes) <= 1000", name="notes_length"),
  )

  id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
  user_id: Mapped[UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"))
  name: Mapped[str] = mapped_column(String(150))
  diagnosis_date: Mapped[date | None] = mapped_column(Date)
  status: Mapped[str] = mapped_column(String(20))
  notes: Mapped[str | None] = mapped_column(Text)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
