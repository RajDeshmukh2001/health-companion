"""create medical record pages

Revision ID: 7ffa95399846
Revises: a921bd37e016
Create Date: 2026-12-23 14:26:47.075433
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "7ffa95399846"
down_revision: str | Sequence[str] | None = "a921bd37e016"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
  """Upgrade database schema."""
  op.create_table(
    "medical_record_pages",
    sa.Column("id", sa.Uuid(), nullable=False),
    sa.Column("medical_record_id", sa.Uuid(), nullable=False),
    sa.Column("page_number", sa.Integer(), nullable=False),
    sa.Column("content", sa.Text(), nullable=False),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.CheckConstraint(
      "page_number > 0", name=op.f("ck_medical_record_pages_positive_page_number")
    ),
    sa.ForeignKeyConstraint(
      ["medical_record_id"],
      ["medical_records.id"],
      name=op.f("fk_medical_record_pages_medical_record_id_medical_records"),
      ondelete="CASCADE",
    ),
    sa.PrimaryKeyConstraint("id", name=op.f("pk_medical_record_pages")),
    sa.UniqueConstraint(
      "medical_record_id", "page_number", name="uq_medical_record_pages_record_page"
    ),
  )
  op.execute("ALTER TABLE public.medical_record_pages ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.medical_record_pages FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  """Downgrade database schema."""
  op.drop_table("medical_record_pages")
