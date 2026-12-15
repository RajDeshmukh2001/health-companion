from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Allergy(Base):
  __tablename__ = "allergies"
  __table_args__ = (
    CheckConstraint(
      "char_length(btrim(allergen_name)) BETWEEN 2 AND 150", name="allergen_name_length"
    ),
    CheckConstraint(
      "allergy_type IN ('medication', 'food', 'environmental', 'other', 'unknown')",
      name="allergy_type_valid",
    ),
    CheckConstraint("char_length(reaction) <= 500", name="reaction_length"),
    CheckConstraint("severity IN ('mild', 'moderate', 'severe', 'unknown')", name="severity_valid"),
    CheckConstraint("char_length(notes) <= 1000", name="notes_length"),
  )

  id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
  user_id: Mapped[UUID] = mapped_column(ForeignKey("profiles.id", ondelete="CASCADE"))
  allergen_name: Mapped[str] = mapped_column(String(150))
  allergy_type: Mapped[str] = mapped_column(String(20))
  reaction: Mapped[str | None] = mapped_column(Text)
  severity: Mapped[str | None] = mapped_column(String(20))
  notes: Mapped[str | None] = mapped_column(Text)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
