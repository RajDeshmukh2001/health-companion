from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Integer, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class HealthProfile(Base):
  __tablename__ = "health_profiles"
  __table_args__ = (
    CheckConstraint("date_of_birth <= CURRENT_DATE", name="date_of_birth_not_future"),
    CheckConstraint(
      "biological_sex IN ('male', 'female', 'intersex', 'unknown')", name="biological_sex_valid"
    ),
    CheckConstraint(
      "blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')",
      name="blood_group_valid",
    ),
    CheckConstraint("height_cm > 0 AND height_cm <= 300", name="height_cm_range"),
    CheckConstraint("weight_kg > 0 AND weight_kg <= 700", name="weight_kg_range"),
    CheckConstraint(
      "(systolic_bp IS NULL AND diastolic_bp IS NULL) OR "
      "(systolic_bp IS NOT NULL AND diastolic_bp IS NOT NULL AND "
      "systolic_bp > diastolic_bp AND diastolic_bp > 0)",
      name="blood_pressure_valid",
    ),
  )

  user_id: Mapped[UUID] = mapped_column(
    ForeignKey("profiles.id", ondelete="CASCADE"), primary_key=True
  )
  date_of_birth: Mapped[date] = mapped_column(Date)
  biological_sex: Mapped[str] = mapped_column(String(20))
  blood_group: Mapped[str | None] = mapped_column(String(3))
  height_cm: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
  weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
  systolic_bp: Mapped[int | None] = mapped_column(Integer)
  diastolic_bp: Mapped[int | None] = mapped_column(Integer)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
  )
