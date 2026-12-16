"""Create medications.

Revision ID: f31b6ac04d92
Revises: e84f091c72ba
"""

import sqlalchemy as sa

from alembic import op

revision: str = "f31b6ac04d92"
down_revision: str | None = "e84f091c72ba"
branch_labels: str | None = None
depends_on: str | None = None


def upgrade() -> None:
  op.create_table(
    "medications",
    sa.Column("id", sa.Uuid(), nullable=False),
    sa.Column("user_id", sa.Uuid(), nullable=False),
    sa.Column("name", sa.String(150), nullable=False),
    sa.Column("purpose", sa.String(150), nullable=False),
    sa.Column("dosage", sa.String(100), nullable=False),
    sa.Column("frequency", sa.String(100), nullable=False),
    sa.Column("prescriber", sa.String(150), nullable=True),
    sa.Column("notes", sa.Text(), nullable=True),
    sa.Column("status", sa.String(20), server_default="active", nullable=False),
    sa.Column(
      "created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column(
      "updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False
    ),
    sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    sa.PrimaryKeyConstraint("id", name=op.f("pk_medications")),
    sa.ForeignKeyConstraint(
      ["user_id"],
      ["profiles.id"],
      name=op.f("fk_medications_user_id_profiles"),
      ondelete="CASCADE",
    ),
    sa.CheckConstraint(
      "char_length(btrim(name)) BETWEEN 2 AND 150", name=op.f("ck_medications_name_length")
    ),
    sa.CheckConstraint(
      "char_length(btrim(purpose)) BETWEEN 2 AND 100", name=op.f("ck_medications_purpose_length")
    ),
    sa.CheckConstraint(
      "char_length(btrim(dosage)) BETWEEN 1 AND 100", name=op.f("ck_medications_dosage_length")
    ),
    sa.CheckConstraint(
      "char_length(btrim(frequency)) BETWEEN 2 AND 100",
      name=op.f("ck_medications_frequency_length"),
    ),
    sa.CheckConstraint("char_length(notes) <= 1000", name=op.f("ck_medications_notes_length")),
    sa.CheckConstraint("status IN ('active', 'paused')", name=op.f("ck_medications_status_valid")),
  )
  op.execute("ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY")
  op.execute("REVOKE ALL ON TABLE public.medications FROM PUBLIC, anon, authenticated")


def downgrade() -> None:
  op.drop_table("medications")
