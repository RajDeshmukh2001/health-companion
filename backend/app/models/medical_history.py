from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class MedicalHistory(Base):
  __tablename__ = "medical_history"
  __table_args__ = (
    CheckConstraint("char_length(btrim(title)) BETWEEN 2 AND 150", name="title_length"),
    CheckConstraint("char_length(btrim(event_type)) BETWEEN 2 AND 100", name="event_type_length"),
    CheckConstraint("event_date <= CURRENT_DATE", name="event_date_not_future"),
    CheckConstraint("char_length(description) <= 2000", name="description_length"),
  )

  id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
  user_id: Mapped[UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"))
  title: Mapped[str] = mapped_column(String(150))
  event_type: Mapped[str] = mapped_column(String(100))
  event_date: Mapped[date | None] = mapped_column(Date)
  description: Mapped[str | None] = mapped_column(Text)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
