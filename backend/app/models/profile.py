from datetime import datetime
from uuid import UUID

from sqlalchemy import (
  CheckConstraint,
  Column,
  DateTime,
  ForeignKey,
  MetaData,
  String,
  Table,
  Uuid,
  func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

auth_users = Table(
  "users",
  MetaData(),
  Column("id", Uuid, primary_key=True),
  schema="auth",
)


class Profile(Base):
  __tablename__ = "profiles"

  __table_args__ = (
    CheckConstraint(
      "char_length(btrim(full_name)) BETWEEN 2 AND 100",
      name="full_name_length",
    ),
  )

  id: Mapped[UUID] = mapped_column(
    Uuid,
    ForeignKey(auth_users.c.id, ondelete="CASCADE"),
    primary_key=True,
  )

  full_name: Mapped[str] = mapped_column(
    String(100),
    nullable=False,
  )

  created_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now(),
    nullable=False,
  )

  updated_at: Mapped[datetime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now(),
    onupdate=func.now(),
    nullable=False,
  )
